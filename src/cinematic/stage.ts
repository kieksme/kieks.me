/**
 * WebGL stage: one particle system that morphs between brand shapes while the page scrolls.
 * Loaded lazily; the page works without it (static SVG fallback).
 */
import {
  BufferAttribute,
  BufferGeometry,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three';
import { FINGER_BACK_RATIO, burstShape, fieldShape, fingerShape, hubShape, mulberry32 } from './shapes';

/** Shape ids as used by the vertex shader. */
export const SHAPES = { finger: 0, field: 1, hub: 2, burst: 3 } as const;
export type ShapeName = keyof typeof SHAPES;

export interface StageState {
  from: number;
  to: number;
  /** 0 → `from`, 1 → `to`. */
  mix: number;
  x: number;
  y: number;
  scale: number;
  rot: number;
  opacity: number;
}

export interface Stage {
  render(time: number, state: StageState, pointer: { x: number; y: number }): void;
  resize(): void;
  destroy(): void;
}

const CAMERA_Z = 6;
const FOV = 45;

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMix;
  uniform float uFrom;
  uniform float uTo;
  uniform float uSize;
  uniform float uScale;
  uniform float uOpacity;
  uniform vec2 uMouse;
  uniform float uMouseStrength;

  attribute vec3 aField;
  attribute vec3 aHub;
  attribute vec3 aBurst;
  attribute vec3 aColor;
  attribute vec2 aRand;

  varying vec3 vColor;
  varying float vAlpha;

  vec3 pick(float id) {
    if (id < 0.5) return position;
    if (id < 1.5) return aField;
    if (id < 2.5) return aHub;
    return aBurst;
  }

  vec3 swirl(vec3 p, float t) {
    return vec3(
      sin(p.y * 1.7 + t) + sin(p.z * 1.3 - t * 0.7),
      sin(p.z * 1.9 + t * 0.8) + sin(p.x * 1.1 + t),
      sin(p.x * 1.5 - t) + sin(p.y * 1.2 + t * 0.6)
    );
  }

  void main() {
    // Every particle leaves a little later than the previous one, so shapes dissolve instead of sliding.
    float m = smoothstep(aRand.x * 0.45, aRand.x * 0.45 + 0.55, uMix);
    vec3 p = mix(pick(uFrom), pick(uTo), m);

    float arc = sin(m * 3.14159265);
    p += swirl(p * 0.6 + aRand.y * 6.0, uTime * 0.4) * arc * 0.55;
    p += swirl(p * 0.9 + aRand.x * 4.0, uTime * 0.3) * 0.03;

    vec4 world = modelMatrix * vec4(p, 1.0);

    vec2 away = world.xy - uMouse;
    float push = smoothstep(1.15, 0.0, length(away)) * uMouseStrength;
    world.xy += normalize(away + 0.0001) * push * 0.42;
    world.z += push * 0.6;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.55 + aRand.y * 0.95) * max(uScale, 0.62) / -mv.z;

    vColor = aColor;
    vAlpha = uOpacity * smoothstep(-15.0, -6.5, mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  precision mediump float;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Hard-edged dot: halftone print rather than a soft glow.
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.4, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

export function createStage(canvas: HTMLCanvasElement, mobile: boolean): Stage | null {
  const count = mobile ? 7000 : 20000;
  const rand = mulberry32(20261130);

  const finger = fingerShape(count, rand);
  const burst = burstShape(count, rand);
  if (!finger || !burst) return null;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setClearColor(0x000000, 0);

  const backCount = Math.floor(count * FINGER_BACK_RATIO);
  const colors = new Float32Array(count * 3);
  const rands = new Float32Array(count * 2);
  const palette = {
    fuchsia: [1, 0, 0x8f / 255],
    aqua: [0, 1, 0xdc / 255],
    white: [1, 1, 1],
  };
  for (let i = 0; i < count; i++) {
    const tint = rand() < 0.03 ? palette.white : i < backCount ? palette.aqua : palette.fuchsia;
    colors.set(tint, i * 3);
    rands[i * 2] = rand();
    rands[i * 2 + 1] = rand();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(finger, 3));
  geometry.setAttribute('aField', new BufferAttribute(fieldShape(count, rand), 3));
  geometry.setAttribute('aHub', new BufferAttribute(hubShape(count, rand), 3));
  geometry.setAttribute('aBurst', new BufferAttribute(burst, 3));
  geometry.setAttribute('aColor', new BufferAttribute(colors, 3));
  geometry.setAttribute('aRand', new BufferAttribute(rands, 2));

  const uniforms = {
    uTime: { value: 0 },
    uMix: { value: 0 },
    uFrom: { value: 0 },
    uTo: { value: 0 },
    uSize: { value: 20 },
    uScale: { value: 1 },
    uOpacity: { value: 0 },
    uMouse: { value: [99, 99] },
    uMouseStrength: { value: 0 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const points = new Points(geometry, material);
  points.frustumCulled = false;
  const scene = new Scene();
  scene.add(points);
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 40);
  camera.position.z = CAMERA_Z;

  let pixelRatio = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
  let viewHeight = 1;
  let viewWidth = 1;

  function resize() {
    viewWidth = window.innerWidth;
    viewHeight = window.innerHeight;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(viewWidth, viewHeight, false);
    camera.aspect = viewWidth / viewHeight;
    camera.updateProjectionMatrix();
    // Dot diameter is tied to the viewport height, so the density reads the same on every screen.
    uniforms.uSize.value = viewHeight * pixelRatio * 0.034;
  }
  resize();

  const onContextLost = (event: Event) => event.preventDefault();
  canvas.addEventListener('webglcontextlost', onContextLost);

  // Adaptive quality: step the pixel ratio down when frames keep running long.
  let lastTime = 0;
  let slowFrames = 0;
  let frames = 0;
  let pointerStrength = 0;
  let rotX = 0;
  let rotY = 0;

  function render(time: number, state: StageState, pointer: { x: number; y: number }) {
    const delta = time - lastTime;
    lastTime = time;
    frames++;
    if (frames > 30 && delta > 0.03 && delta < 0.5) slowFrames++;
    if (frames % 120 === 0) {
      if (slowFrames > 50 && pixelRatio > 1) {
        pixelRatio = Math.max(1, pixelRatio - 0.5);
        resize();
      }
      slowFrames = 0;
    }

    uniforms.uTime.value = time;
    uniforms.uFrom.value = state.from;
    uniforms.uTo.value = state.to;
    uniforms.uMix.value = state.mix;
    uniforms.uOpacity.value = state.opacity;
    uniforms.uScale.value = state.scale;

    // Pointer in world units on the z = 0 plane.
    const halfHeight = Math.tan((FOV * Math.PI) / 360) * CAMERA_Z;
    const hasPointer = pointer.x > -2;
    uniforms.uMouse.value = [pointer.x * halfHeight * camera.aspect, pointer.y * halfHeight];
    pointerStrength += ((hasPointer ? 1 : 0) - pointerStrength) * 0.06;
    uniforms.uMouseStrength.value = pointerStrength;

    const targetY = (hasPointer ? pointer.x * 0.22 : 0) + Math.sin(time * 0.25) * 0.1;
    const targetX = (hasPointer ? -pointer.y * 0.14 : 0) + Math.cos(time * 0.2) * 0.05;
    rotY += (targetY - rotY) * 0.05;
    rotX += (targetX - rotX) * 0.05;

    points.position.set(state.x, state.y, 0);
    points.scale.setScalar(state.scale);
    points.rotation.set(rotX, rotY, state.rot);

    renderer.render(scene, camera);
  }

  function destroy() {
    canvas.removeEventListener('webglcontextlost', onContextLost);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  }

  return { render, resize, destroy };
}
