/**
 * Choreography for the cinematic home page: Lenis smooth scroll, GSAP ScrollTrigger scenes,
 * SplitText typography and the lazily loaded WebGL stage.
 * With `prefers-reduced-motion` nothing here animates; the page stays a static document.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import type { ShapeName, Stage, StageState } from './stage';

gsap.registerPlugin(ScrollTrigger, SplitText);

interface Preset {
  shape: ShapeName;
  x: number;
  y: number;
  scale: number;
  rot: number;
  opacity: number;
}

const SHAPE_IDS: Record<ShapeName, number> = { finger: 0, field: 1, hub: 2, burst: 3 };

// Where the particles sit in each scene: [wide screens, narrow screens].
const PRESETS: Record<string, [Preset, Preset]> = {
  hero: [
    { shape: 'finger', x: 0.55, y: 0.3, scale: 0.9, rot: 0, opacity: 1 },
    { shape: 'finger', x: 0.05, y: -1.35, scale: 1.8, rot: 0, opacity: 0.45 },
  ],
  haltung: [
    { shape: 'field', x: 0, y: 0, scale: 1, rot: 0.15, opacity: 0.5 },
    { shape: 'field', x: 0, y: 0, scale: 0.8, rot: 0.15, opacity: 0.45 },
  ],
  leistungen: [
    { shape: 'field', x: 0, y: 0, scale: 1.15, rot: -0.25, opacity: 0.32 },
    { shape: 'field', x: 0, y: 0, scale: 0.9, rot: -0.25, opacity: 0.3 },
  ],
  opensource: [
    { shape: 'hub', x: 0.46, y: 0, scale: 0.8, rot: 0, opacity: 0.95 },
    { shape: 'hub', x: 0, y: 0.2, scale: 1.7, rot: 0, opacity: 0.28 },
  ],
  csp: [
    { shape: 'burst', x: 0.5, y: 0, scale: 0.9, rot: 0.2, opacity: 1 },
    { shape: 'burst', x: 0, y: 0, scale: 1.9, rot: 0.2, opacity: 0.3 },
  ],
  team: [
    { shape: 'field', x: 0, y: 0, scale: 1, rot: 0.35, opacity: 0.3 },
    { shape: 'field', x: 0, y: 0, scale: 0.8, rot: 0.35, opacity: 0.28 },
  ],
  faq: [
    { shape: 'field', x: 0, y: 0, scale: 1.2, rot: 0.6, opacity: 0.2 },
    { shape: 'field', x: 0, y: 0, scale: 0.9, rot: 0.6, opacity: 0.2 },
  ],
  cta: [
    { shape: 'finger', x: -0.52, y: -0.1, scale: 0.86, rot: 0.08, opacity: 1 },
    { shape: 'finger', x: 0, y: 1.3, scale: 1.6, rot: 0.08, opacity: 0.4 },
  ],
};

let teardown: (() => void) | undefined;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

function fontsReady() {
  return Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 1500))]);
}

function setupMenu(root: HTMLElement, lenis: Lenis | undefined, animate: boolean) {
  const button = root.querySelector<HTMLButtonElement>('[data-cine-menu-button]');
  const menu = root.querySelector<HTMLElement>('[data-cine-menu]');
  const main = root.querySelector<HTMLElement>('main');
  if (!button || !menu || !main) return () => {};
  const label = button.querySelector<HTMLElement>('[data-cine-menu-label]');
  let open = false;

  function toggle(next: boolean) {
    if (next === open) return;
    open = next;
    button!.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'schließen' : 'menü';
    main!.inert = open;
    if (open) {
      lenis?.stop();
      menu!.hidden = false;
      if (animate) {
        gsap.fromTo(
          menu,
          { clipPath: 'inset(0 0 100% 0)' },
          { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'power4.inOut' }
        );
        gsap.from(menu!.querySelectorAll('[data-cine-menu-item]'), {
          yPercent: 110,
          duration: 0.8,
          ease: 'power4.out',
          stagger: 0.05,
          delay: 0.25,
        });
      }
      menu!.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    } else {
      lenis?.start();
      if (animate) {
        gsap.to(menu, {
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.5,
          ease: 'power3.inOut',
          onComplete: () => {
            menu!.hidden = true;
          },
        });
      } else {
        menu!.hidden = true;
      }
    }
  }

  const onClick = () => toggle(!open);
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) {
      toggle(false);
      button.focus();
    }
  };
  const onLink = (event: Event) => {
    if ((event.target as HTMLElement).closest('a')) toggle(false);
  };
  button.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  menu.addEventListener('click', onLink);
  return () => {
    button.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
    menu.removeEventListener('click', onLink);
    main.inert = false;
  };
}

function init() {
  teardown?.();
  teardown = undefined;

  const root = document.querySelector<HTMLElement>('[data-cine]');
  if (!root) return;
  const html = document.documentElement;
  const cleanups: (() => void)[] = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    html.classList.remove('cine-js');
    cleanups.push(setupMenu(root, undefined, false));
    teardown = () => cleanups.forEach((fn) => fn());
    return;
  }

  html.classList.add('cine-js');
  const narrow = window.matchMedia('(max-width: 1023px)');
  let alive = true;

  // --- Smooth scroll, driven by the GSAP ticker so scroll and animation share one clock.
  const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  const tickLenis = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tickLenis);
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  cleanups.push(() => {
    gsap.ticker.remove(tickLenis);
    lenis.destroy();
  });
  cleanups.push(setupMenu(root, lenis, true));

  // --- WebGL stage. The scene the particles show is derived from the scroll position every frame.
  const canvas = root.querySelector<HTMLCanvasElement>('[data-cine-canvas]');
  const scenes = [...root.querySelectorAll<HTMLElement>('[data-stage]')];
  const hudIndex = root.querySelector<HTMLElement>('[data-cine-hud-index]');
  const hudLabel = root.querySelector<HTMLElement>('[data-cine-hud-label]');
  const pointer = { x: -9, y: -9 };
  const current: StageState = { from: 0, to: 0, mix: 0, x: 0, y: 0, scale: 1, rot: 0, opacity: 0 };
  const curtain = { value: 0 };
  let stage: Stage | null = null;
  let visible = true;
  let shownScene = -1;

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
  };
  const onPointerLeave = () => {
    pointer.x = -9;
    pointer.y = -9;
  };
  const onVisibility = () => {
    visible = !document.hidden;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onPointerLeave);
  document.addEventListener('visibilitychange', onVisibility);
  cleanups.push(() => {
    window.removeEventListener('pointermove', onPointerMove);
    document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    document.removeEventListener('visibilitychange', onVisibility);
  });

  const presetOf = (index: number) => {
    const pair = PRESETS[scenes[index]?.dataset.stage ?? ''] ?? PRESETS.hero;
    return pair[narrow.matches ? 1 : 0];
  };

  const tickStage = (time: number) => {
    if (!visible || scenes.length === 0) return;
    const viewport = window.innerHeight;
    // Each scene boundary contributes 0…1 while the next scene travels into view.
    let position = 0;
    for (let i = 1; i < scenes.length; i++) {
      position += clamp01((viewport * 0.92 - scenes[i].getBoundingClientRect().top) / (viewport * 0.72));
    }
    const index = Math.min(scenes.length - 1, Math.floor(position));
    const next = Math.min(scenes.length - 1, index + 1);
    const mix = index === next ? 0 : position - index;
    // Presets are relative: x in half viewport widths, scale shrinks until the shape fits the frame.
    const halfWidth = (2.485 * window.innerWidth) / viewport;
    const fit = Math.min(1, halfWidth / 4.4);
    const a = presetOf(index);
    const b = presetOf(next);
    const t = ease(mix);

    current.from = SHAPE_IDS[a.shape];
    current.to = SHAPE_IDS[b.shape];
    current.mix = a.shape === b.shape ? 0 : mix;
    const follow = 0.085;
    current.x = lerp(current.x, lerp(a.x, b.x, t) * halfWidth, follow);
    current.y = lerp(current.y, lerp(a.y, b.y, t), follow);
    current.scale = lerp(current.scale, lerp(a.scale, b.scale, t) * fit, follow);
    current.rot = lerp(current.rot, lerp(a.rot, b.rot, t), follow);
    current.opacity = lerp(current.opacity, lerp(a.opacity, b.opacity, t) * curtain.value, follow);

    const active = Math.round(position);
    if (active !== shownScene) {
      shownScene = active;
      if (hudIndex) hudIndex.textContent = String(active + 1).padStart(2, '0');
      if (hudLabel) hudLabel.textContent = scenes[active]?.dataset.stageLabel ?? '';
    }
    stage?.render(time, current, pointer);
  };
  gsap.ticker.add(tickStage);
  cleanups.push(() => gsap.ticker.remove(tickStage));

  if (canvas) {
    import('./stage')
      .then(({ createStage }) => {
        if (!alive) return;
        stage = createStage(canvas, narrow.matches);
        if (!stage) return;
        html.classList.add('cine-webgl');
        const preset = presetOf(0);
        Object.assign(current, { x: 0, y: preset.y - 0.6, scale: 0.4, rot: preset.rot });
        const onResize = () => stage?.resize();
        window.addEventListener('resize', onResize);
        cleanups.push(() => window.removeEventListener('resize', onResize));
      })
      .catch(() => {
        /* The static fallback artwork stays visible. */
      });
  }
  cleanups.push(() => {
    stage?.destroy();
    stage = null;
    html.classList.remove('cine-webgl');
  });

  // --- Scenes
  const media = gsap.matchMedia();
  const context = gsap.context(() => {
    const q = gsap.utils.selector(root);

    // Scroll progress + header that steps aside while reading.
    gsap.to(q('[data-cine-progress]'), {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    });
    const header = q('[data-cine-header]')[0];
    if (header) {
      const showHeader = gsap.quickTo(header, 'yPercent', { duration: 0.5, ease: 'power3.out' });
      ScrollTrigger.create({
        start: 120,
        end: 'max',
        onUpdate: (self) => showHeader(self.direction === 1 && !header.contains(document.activeElement) ? -120 : 0),
        onLeaveBack: () => showHeader(0),
      });
    }

    // Hero drifts back while the next scene comes in.
    gsap.to(q('[data-hero-content]'), {
      yPercent: -18,
      autoAlpha: 0,
      ease: 'none',
      scrollTrigger: { trigger: q('[data-stage="hero"]')[0], start: 'top top', end: 'bottom 35%', scrub: true },
    });

    // Haltung: three statements, pinned and scrubbed.
    const haltung = q('[data-haltung]')[0];
    const statements = q('[data-statement]');
    if (haltung && statements.length) {
      const counter = q('[data-haltung-count]')[0];
      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: haltung,
          start: 'top top',
          end: () => `+=${window.innerHeight * statements.length * 0.9}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (!counter) return;
            const active = Math.min(statements.length, Math.floor(self.progress * statements.length) + 1);
            counter.textContent = String(active).padStart(2, '0');
          },
        },
      });
      statements.forEach((statement, i) => {
        const keep = SplitText.create(statement.querySelector('[data-keep]'), { type: 'chars' });
        const drop = statement.querySelector('[data-drop]');
        const strike = statement.querySelector('[data-strike]');
        const instead = statement.querySelector('[data-instead]');
        if (i > 0) gsap.set(statement, { autoAlpha: 0 });
        timeline
          .set(statement, { autoAlpha: 1 })
          .from(keep.chars, { yPercent: 115, rotate: 8, autoAlpha: 0, stagger: 0.035, duration: 0.7 })
          .from(instead, { autoAlpha: 0, x: -24, duration: 0.4 }, '-=0.3')
          .from(drop, { autoAlpha: 0, yPercent: 40, duration: 0.5 }, '-=0.2')
          .to(strike, { scaleX: 1, duration: 0.45, ease: 'power2.inOut' })
          .to(drop, { opacity: 0.38, duration: 0.3 }, '<');
        if (i < statements.length - 1) {
          timeline.to(statement, { autoAlpha: 0, yPercent: -22, duration: 0.5, ease: 'power2.in' }, '+=0.35');
        } else {
          timeline.to({}, { duration: 0.4 });
        }
      });
    }

    // Leistungen: horizontal reel on wide screens, plain reveals below.
    media.add('(min-width: 1024px)', () => {
      const section = q('[data-reel]')[0];
      const track = q('[data-reel-track]')[0];
      if (!section || !track) return;
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const reel = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      gsap.to(q('[data-reel-bar]'), {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${distance()}`, scrub: 0.6 },
      });
      q('[data-reel-panel]').forEach((panel) => {
        gsap.fromTo(
          panel.querySelector('[data-reel-num]'),
          { xPercent: 22 },
          {
            xPercent: -22,
            ease: 'none',
            scrollTrigger: {
              trigger: panel,
              containerAnimation: reel,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );
      });
    });
    media.add('(max-width: 1023px)', () => {
      q('[data-reel-panel]').forEach((panel) => {
        gsap.from(panel, {
          y: 60,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: panel, start: 'top 88%', once: true },
        });
      });
    });

    // CSP: the purple backdrop opens as an iris and closes again on the way out.
    const csp = q('[data-stage="csp"]')[0];
    const backdrop = q('[data-cine-backdrop]')[0];
    // One trigger owns the whole pass, so a fast scroll can never leave the iris half open.
    if (csp && backdrop) {
      const iris = { value: 0, origin: '72% 55%' };
      const irisTo = gsap.quickTo(iris, 'value', {
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          backdrop.style.clipPath = `circle(${(iris.value * 150).toFixed(2)}% at ${iris.origin})`;
        },
      });
      const update = (self: ScrollTrigger) => {
        const viewport = window.innerHeight;
        const total = self.end - self.start;
        const travelled = self.progress * total;
        const opening = clamp01(travelled / (viewport * 0.7));
        const closing = clamp01((total - travelled) / (viewport * 0.65));
        iris.origin = travelled > total / 2 ? '28% 45%' : '72% 55%';
        irisTo(Math.min(opening, closing));
      };
      ScrollTrigger.create({
        trigger: csp,
        start: 'top 85%',
        end: 'bottom 20%',
        onUpdate: update,
        onRefresh: update,
      });
    }

    // Portraits: curtain reveal, then the image settles while it passes.
    q('[data-portrait]').forEach((portrait) => {
      const image = portrait.querySelector('img');
      gsap.fromTo(
        portrait,
        { clipPath: 'inset(100% 0 0 0)' },
        {
          clipPath: 'inset(0% 0 0 0)',
          duration: 1.2,
          ease: 'power4.inOut',
          scrollTrigger: { trigger: portrait, start: 'top 82%', once: true },
        }
      );
      if (image) {
        gsap.fromTo(
          image,
          { scale: 1.25, yPercent: -6 },
          {
            scale: 1,
            yPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: portrait, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        );
      }
    });

    // Rows that draw their rule and slide in.
    q('[data-rows]').forEach((group) => {
      gsap.from(group.querySelectorAll('[data-row]'), {
        x: -40,
        autoAlpha: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.09,
        scrollTrigger: { trigger: group, start: 'top 82%', once: true },
      });
    });

    // Closing marquee leans with the scroll direction.
    const marquee = q('[data-cine-marquee]')[0];
    if (marquee) {
      gsap.fromTo(
        marquee,
        { xPercent: 0 },
        {
          xPercent: -28,
          ease: 'none',
          scrollTrigger: { trigger: marquee, start: 'top bottom', end: 'bottom top', scrub: 0.4 },
        }
      );
    }

    ScrollTrigger.batch(q('[data-reveal]'), {
      start: 'top 88%',
      once: true,
      onEnter: (elements) =>
        gsap.to(elements, { y: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }),
    });
    gsap.set(q('[data-reveal]'), { y: 36, autoAlpha: 0 });

    // Pointer-only details.
    media.add('(hover: hover) and (pointer: fine)', () => {
      const cursor = q('[data-cine-cursor]')[0];
      if (cursor) {
        const moveX = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' });
        const moveY = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' });
        const onMove = (event: PointerEvent) => {
          moveX(event.clientX);
          moveY(event.clientY);
          gsap.to(cursor, { autoAlpha: 1, duration: 0.3, overwrite: 'auto' });
        };
        const onOver = (event: Event) => {
          const hit = (event.target as HTMLElement).closest('a, button, summary');
          gsap.to(cursor, { scale: hit ? 2.6 : 1, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        root.addEventListener('pointerover', onOver);
        return () => {
          window.removeEventListener('pointermove', onMove);
          root.removeEventListener('pointerover', onOver);
        };
      }
    });
    media.add('(hover: hover) and (pointer: fine)', () => {
      const handlers = q('[data-magnetic]').map((element) => {
        const x = gsap.quickTo(element, 'x', { duration: 0.5, ease: 'power3.out' });
        const y = gsap.quickTo(element, 'y', { duration: 0.5, ease: 'power3.out' });
        const onMove = (event: PointerEvent) => {
          const rect = element.getBoundingClientRect();
          x((event.clientX - rect.left - rect.width / 2) * 0.28);
          y((event.clientY - rect.top - rect.height / 2) * 0.28);
        };
        const onLeave = () => {
          x(0);
          y(0);
        };
        element.addEventListener('pointermove', onMove);
        element.addEventListener('pointerleave', onLeave);
        return () => {
          element.removeEventListener('pointermove', onMove);
          element.removeEventListener('pointerleave', onLeave);
        };
      });
      return () => handlers.forEach((off) => off());
    });
  }, root);
  cleanups.push(() => {
    media.revert();
    context.revert();
  });

  // --- Typography needs the real fonts before it is split into lines.
  fontsReady().then(() => {
    if (!alive) return;
    context.add(() => {
      const q = gsap.utils.selector(root);

      q('[data-split]').forEach((heading) => {
        SplitText.create(heading, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'cine-line',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.1,
              ease: 'power4.out',
              stagger: 0.09,
              scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
            }),
        });
      });

      // Opening: the frame opens, the title is set letter by letter, the stage lights up.
      const lines = q('[data-hero-line]');
      const split = SplitText.create(lines, { type: 'lines,chars', mask: 'lines', linesClass: 'cine-line' });
      gsap.set(q('[data-hero-title]'), { visibility: 'visible' });
      const intro = gsap.timeline({
        defaults: { ease: 'power4.out' },
        onComplete: () => {
          split.revert();
          html.classList.add('cine-ready');
        },
      });
      intro
        .to(q('[data-curtain-line]'), { scaleX: 1, duration: 0.7, ease: 'power3.inOut' })
        .to(q('[data-curtain-top]'), { yPercent: -100, duration: 1.1, ease: 'power4.inOut' }, '+=0.05')
        .to(q('[data-curtain-bottom]'), { yPercent: 100, duration: 1.1, ease: 'power4.inOut' }, '<')
        .to(q('[data-curtain-line]'), { autoAlpha: 0, duration: 0.3 }, '<')
        .set(q('[data-curtain]'), { display: 'none' })
        .add(() => lenis.start(), '<')
        .to(curtain, { value: 1, duration: 1.6, ease: 'power2.out' }, '-=0.9')
        .from(split.chars, { yPercent: 115, rotate: 7, duration: 1, stagger: 0.022 }, '-=1.5')
        .fromTo(
          q('[data-hero-fade]'),
          { y: 28, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.09 },
          '-=0.8'
        )
        .fromTo(q('[data-cine-header]'), { yPercent: -120 }, { yPercent: 0, duration: 0.9 }, '<')
        .fromTo(q('[data-cine-hud]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, '<0.2');

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
  });

  teardown = () => {
    alive = false;
    cleanups.forEach((fn) => fn());
    html.classList.remove('cine-js', 'cine-ready');
  };
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', () => {
  teardown?.();
  teardown = undefined;
});
