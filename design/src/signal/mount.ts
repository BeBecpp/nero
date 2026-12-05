/**
 * Progressive mount for THE SIGNAL.
 *
 * The figure's static poster is real HTML (an <img> rendered from this same
 * scene). The canvas only boots when the figure is near the viewport and the
 * device can run WebGL2. If anything fails, the poster simply stays.
 *
 * Query params (for review + deterministic captures):
 *   ?mode=solid|wire|ascii  ?t=<seconds> (renders one still frame)  ?rm=1  ?q=low
 */
import { SignalScene, type SignalMode } from './scene';

declare global {
  interface Window {
    __signal?: SignalScene;
    __signalReady?: boolean;
  }
}

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch {
    return false;
  }
}

export function mountSignal(figure: HTMLElement) {
  {
    const q = new URLSearchParams(location.search);
    const d: Record<string, number> = {};
    for (const k of ['phase', 'gap', 'rx', 'ry', 'rz']) if (q.has(k)) d[k] = parseFloat(q.get(k)!);
    (window as unknown as { __signalDebug: object }).__signalDebug = d;
  }
  const stage = figure.querySelector<HTMLElement>('[data-signal-stage]');
  if (!stage) return;
  const params = new URLSearchParams(location.search);
  const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = params.get('rm') === '1' || mql.matches;
  const stillT = params.has('t') ? parseFloat(params.get('t')!) : null;

  if (params.get('nogl') === '1' || !webglOK()) {
    figure.dataset.state = 'fallback';
    return;
  }

  const buttons = Array.from(figure.querySelectorAll<HTMLButtonElement>('[data-mode]'));
  const playBtn = figure.querySelector<HTMLButtonElement>('[data-play]');
  const resetBtn = figure.querySelector<HTMLButtonElement>('[data-reset]');
  const live = figure.querySelector<HTMLElement>('[data-live]');

  let scene: SignalScene | null = null;

  const boot = () => {
    if (scene) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'signal-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    stage.appendChild(canvas);
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const low = params.get('q') === 'low' || (coarse && window.innerWidth < 768) || (navigator.hardwareConcurrency || 8) <= 2;
    try {
      scene = new SignalScene(canvas, stage, {
        quality: low ? 'low' : 'high',
        dprCap: low ? 1.5 : 2,
        reducedMotion,
        // Arrival only plays if the canvas is ready almost immediately; if the
        // poster has already been on screen, start on the composed pose so the
        // canvas replaces it without a visible jump.
        startTime: stillT ?? (performance.now() < 900 ? 0 : 1.6),
        framing: figure.dataset.framing === 'square' ? 'square' : 'hero',
        onState: ({ mode, playing }) => {
          buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
          if (playBtn) {
            playBtn.setAttribute('aria-pressed', String(!playing));
            playBtn.querySelector('[data-label]')!.textContent = playing ? 'Pause' : 'Play';
          }
          figure.dataset.mode = mode;
        },
        onLost: () => {
          figure.dataset.state = 'fallback';
        },
      });
    } catch (err) {
      console.warn('[signal] falling back to poster', err);
      canvas.remove();
      figure.dataset.state = 'fallback';
      return;
    }
    window.__signal = scene;
    const initialMode = (params.get('mode') as SignalMode) || 'solid';
    if (reducedMotion) scene.pause();
    if (stillT !== null) {
      scene.pause();
      scene.setMode(initialMode);
      // wait for fonts so the ascii atlas uses Plex Mono
      document.fonts.ready.then(() => {
        scene!.ascii.resize(stage.clientWidth, stage.clientHeight, window.devicePixelRatio || 1);
        if (params.has('p')) scene!.setScrollProgress(parseFloat(params.get('p')!));
        scene!.renderAt(stillT);
        requestAnimationFrame(() => {
          figure.dataset.state = 'live';
          window.__signalReady = true;
        });
      });
    } else {
      scene.setMode(initialMode);
      requestAnimationFrame(() => {
        figure.dataset.state = 'live';
        window.__signalReady = true;
      });
    }

    buttons.forEach((b) =>
      b.addEventListener('click', () => {
        scene!.setMode(b.dataset.mode as SignalMode);
        if (live) live.textContent = `${b.textContent?.trim()} mode`;
      }),
    );
    playBtn?.addEventListener('click', () => scene!.toggle());
    resetBtn?.addEventListener('click', () => scene!.reset());

    // pause offscreen
    new IntersectionObserver(([entry]) => scene?.setVisible(entry.isIntersecting), { rootMargin: '80px' }).observe(stage);

    // chapter transition: first ~35% of the hero scroll
    const hero = figure.closest<HTMLElement>('[data-signal-scroll]');
    if (hero && !reducedMotion && stillT === null) {
      const onScroll = () => {
        const r = hero.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / (r.height * 0.85)));
        scene?.setScrollProgress(p);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  };

  // lazy boot when near viewport and the browser is idle
  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        io.disconnect();
        const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: object) => void }).requestIdleCallback;
        if (idle && stillT === null) idle(boot, { timeout: 600 });
        else boot();
      }
    },
    { rootMargin: '200px' },
  );
  io.observe(figure);
}

document.querySelectorAll<HTMLElement>('[data-signal]').forEach(mountSignal);
