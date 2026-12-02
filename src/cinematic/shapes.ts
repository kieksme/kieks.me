/**
 * Particle targets for the cinematic stage. Brand shapes are sampled from the
 * original logo paths with the Canvas API, so the particles form the real mark.
 */

// Pointing finger from the kieks.me logo (viewBox 426.866 × 335.26): back layer (aqua) and front layer (fuchsia).
const FINGER_VIEWBOX = { w: 426.866, h: 335.26 };
const FINGER_BACK =
  'M72.9399 42.2173C37.8987 47.1366 13.4845 79.4993 18.4092 114.502L39.2155 262.382C44.1403 297.384 76.539 321.771 111.58 316.852L254.337 296.811C273.318 294.146 286.542 276.616 283.875 257.657C281.207 238.697 263.658 225.488 244.677 228.152C263.658 225.488 276.882 207.958 274.215 188.998C271.547 170.039 253.998 156.829 235.017 159.494C253.998 156.829 267.222 139.299 264.555 120.34C261.887 101.38 244.338 88.1704 225.357 90.835L380.892 69.0003C399.873 66.3357 413.097 48.8059 410.429 29.8463C407.762 10.8867 390.213 -2.3229 371.232 0.341689L158.418 30.2175C157.157 30.3946 155.921 30.6373 154.713 30.9417C153.019 31.0443 151.316 31.2146 149.606 31.4546L72.9399 42.2173Z';
const FINGER_FRONT =
  'M55.1622 59.9951C20.121 64.9144 -4.2932 97.2771 0.631514 132.279L21.4378 280.159C26.3625 315.162 58.7613 339.549 93.8024 334.629L236.56 314.589C255.54 311.924 268.765 294.394 266.097 275.435C263.43 256.475 245.88 243.265 226.9 245.93C245.88 243.265 259.105 225.736 256.437 206.776C253.769 187.816 236.22 174.607 217.24 177.271C236.22 174.607 249.445 157.077 246.777 138.117C244.109 119.158 226.56 105.948 207.579 108.613L363.114 86.7781C382.095 84.1135 395.319 66.5837 392.652 47.6241C389.984 28.6645 372.435 15.4549 353.454 18.1195L140.64 47.9953C139.379 48.1724 138.143 48.4151 136.936 48.7195C135.241 48.8221 133.538 48.9924 131.828 49.2324L55.1622 59.9951Z';

// Pop-art burst star (viewBox 400 × 400).
const BURST_VIEWBOX = { w: 400, h: 400 };
const BURST =
  'M200 0L237.27 60.9067L300 26.7949L301.823 98.1766L373.205 100L339.093 162.73L400 200L339.093 237.27L373.205 300L301.823 301.823L300 373.205L237.27 339.093L200 400L162.73 339.093L100 373.205L98.1766 301.823L26.7949 300L60.9067 237.27L0 200L60.9067 162.73L26.7949 100L98.1766 98.1766L100 26.7949L162.73 60.9067L200 0Z';

export type Rand = () => number;

export function mulberry32(seed: number): Rand {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Mask {
  /** Flat [x0, y0, x1, y1, …] list of filled pixels. */
  px: number[];
  w: number;
  h: number;
}

function rasterize(d: string, viewBox: { w: number; h: number }, keep?: (x: number, y: number, w: number) => boolean) {
  const res = 360;
  const canvas = document.createElement('canvas');
  const scale = res / viewBox.w;
  canvas.width = res;
  canvas.height = Math.ceil(viewBox.h * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.scale(scale, scale);
  ctx.fill(new Path2D(d));
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px: number[] = [];
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      if (data[(y * canvas.width + x) * 4 + 3] > 128 && (!keep || keep(x, y, canvas.width))) px.push(x, y);
    }
  }
  return px.length ? ({ px, w: canvas.width, h: canvas.height } satisfies Mask) : null;
}

/** Writes `count` points sampled from the mask into `out`, starting at particle `offset`. */
function fill(out: Float32Array, offset: number, count: number, mask: Mask, width: number, z: number, rand: Rand) {
  const total = mask.px.length / 2;
  const aspect = mask.h / mask.w;
  for (let i = 0; i < count; i++) {
    const k = Math.floor(rand() * total) * 2;
    const o = (offset + i) * 3;
    out[o] = ((mask.px[k] + rand()) / mask.w - 0.5) * width;
    out[o + 1] = (0.5 * aspect - (mask.px[k + 1] + rand()) / mask.w) * width;
    out[o + 2] = z + (rand() - 0.5) * 0.08;
  }
}

function sphere(out: Float32Array, i: number, cx: number, cy: number, cz: number, r: number, rand: Rand) {
  const u = rand() * 2 - 1;
  const phi = rand() * Math.PI * 2;
  const s = Math.sqrt(1 - u * u);
  out[i * 3] = cx + r * s * Math.cos(phi);
  out[i * 3 + 1] = cy + r * s * Math.sin(phi);
  out[i * 3 + 2] = cz + r * u;
}

/** Share of the particles that forms the back layer of the finger (drawn first, in aqua). */
export const FINGER_BACK_RATIO = 0.2;

/**
 * The logo finger. The back layer only keeps the rim that peeks out behind the front layer,
 * so the two colours stay separate instead of mixing into noise.
 */
export function fingerShape(count: number, rand: Rand): Float32Array | null {
  const front = rasterize(FINGER_FRONT, FINGER_VIEWBOX);
  if (!front) return null;
  const covered = new Uint8Array(front.w * front.h);
  for (let i = 0; i < front.px.length; i += 2) covered[front.px[i + 1] * front.w + front.px[i]] = 1;
  const back = rasterize(FINGER_BACK, FINGER_VIEWBOX, (x, y, w) => covered[y * w + x] === 0);
  if (!back) return null;
  const out = new Float32Array(count * 3);
  const backCount = Math.floor(count * FINGER_BACK_RATIO);
  fill(out, 0, backCount, back, 4.2, -0.1, rand);
  fill(out, backCount, count - backCount, front, 4.2, 0.1, rand);
  return out;
}

/** Burst star, hollowed into a jagged ring. */
export function burstShape(count: number, rand: Rand): Float32Array | null {
  const mask = rasterize(BURST, BURST_VIEWBOX, (x, y, w) => Math.hypot(x - w / 2, y - w / 2) > w * 0.3);
  if (!mask) return null;
  const out = new Float32Array(count * 3);
  fill(out, 0, count, mask, 3.9, 0, rand);
  return out;
}

/** Wide ambient volume behind text-heavy scenes. */
export function fieldShape(count: number, rand: Rand): Float32Array {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    out[i * 3] = (rand() - 0.5) * 19;
    out[i * 3 + 1] = (rand() - 0.5) * 10;
    out[i * 3 + 2] = -7 + rand() * 9;
  }
  return out;
}

/** Agent hub: a core, six satellites, spokes and an outer ring. */
export function hubShape(count: number, rand: Rand): Float32Array {
  const out = new Float32Array(count * 3);
  const satellites = Array.from({ length: 6 }, (_, k) => {
    const a = (k / 6) * Math.PI * 2 + 0.3;
    return [Math.cos(a) * 2.05, Math.sin(a) * 1.7, Math.sin(a * 2) * 0.5] as const;
  });
  for (let i = 0; i < count; i++) {
    const pick = rand();
    const s = satellites[Math.floor(rand() * satellites.length)];
    if (pick < 0.28) {
      sphere(out, i, 0, 0, 0, 0.72, rand);
    } else if (pick < 0.58) {
      sphere(out, i, s[0], s[1], s[2], 0.3, rand);
    } else if (pick < 0.82) {
      const t = 0.3 + rand() * 0.6;
      out[i * 3] = s[0] * t + (rand() - 0.5) * 0.03;
      out[i * 3 + 1] = s[1] * t + (rand() - 0.5) * 0.03;
      out[i * 3 + 2] = s[2] * t + (rand() - 0.5) * 0.03;
    } else {
      const a = rand() * Math.PI * 2 + 0.3;
      out[i * 3] = Math.cos(a) * 2.05 + (rand() - 0.5) * 0.04;
      out[i * 3 + 1] = Math.sin(a) * 1.7 + (rand() - 0.5) * 0.04;
      out[i * 3 + 2] = Math.sin(a * 2) * 0.5;
    }
  }
  return out;
}
