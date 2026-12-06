'use client';

import { useEffect, useRef, useState } from 'react';
import type { SignalMode, SignalScene } from '@/lib/gl/signal/scene';

declare global {
  interface Window {
    __signal?: SignalScene;
    __signalReady?: boolean;
  }
}

const MODES: SignalMode[] = ['solid', 'wire', 'ascii'];

function hasWebGL2() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/**
 * THE SIGNAL. First paint is a real <img> poster rendered from this same scene;
 * the canvas boots only near the viewport, when idle, on WebGL2. Any failure
 * (no WebGL, shader error, lost context) leaves the poster in place.
 */
export function SignalFigure({
  framing = 'hero',
  className = '',
  caption = 'Fig. 001 — The Signal',
  scrollRoot,
  peek = false,
  controls = true,
}: {
  framing?: 'hero' | 'square';
  className?: string;
  caption?: string;
  /** CSS selector of the section whose scroll opens the ribbon into lines. */
  scrollRoot?: string;
  peek?: boolean;
  controls?: boolean;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const fig = useRef<HTMLElement>(null);
  const scene = useRef<SignalScene | null>(null);
  const [state, setState] = useState<'poster' | 'live' | 'fallback'>('poster');
  const [mode, setMode] = useState<SignalMode>('solid');
  const [playing, setPlaying] = useState(true);
  const [announce, setAnnounce] = useState('');

  useEffect(() => {
    const host = stage.current;
    const figure = fig.current;
    if (!host || !figure) return;
    const params = new URLSearchParams(location.search);
    if (params.get('nogl') === '1' || !hasWebGL2()) {
      setState('fallback');
      return;
    }
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches || params.get('rm') === '1';
    const stillT = params.has('t') ? parseFloat(params.get('t')!) : null;
    const t0 = performance.now();
    // hero only: the poster waits ~1.1 s (CSS) so a fast boot can open on an empty stage
    const intro = framing === 'hero' && !rm && stillT === null && performance.now() < 1100;
    let disposed = false;
    let offScroll: (() => void) | undefined;

    const boot = async () => {
      try {
        const [{ SignalScene }, core] = await Promise.all([import('@/lib/gl/signal/scene'), import('@/lib/gl/core')]);
        if (disposed) return;
        const canvas = document.createElement('canvas');
        canvas.className = 'signal-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        host.appendChild(canvas);
        const low = core.lowTier();
        // decided at construction: only if the poster has not appeared yet
        const glyphArrival = intro && performance.now() < 1150;
        // claim the stage now: shader compilation can outlast the poster's CSS delay
        if (glyphArrival) figure.dataset.booting = '';
        const s = new SignalScene(canvas, host, {
          quality: low ? 'low' : 'high',
          dprCap: low ? 1.5 : 2,
          reducedMotion: rm,
          // arrival only if the canvas is ready almost at once; otherwise start on
          // the composed pose so it replaces the poster with no visible jump
          startTime: stillT ?? (glyphArrival || (performance.now() - t0 < 900 && performance.now() < 2500) ? 0 : 1.6),
          // the glyph arrival only when the stage is still empty (poster not yet shown, see CSS)
          boot: glyphArrival,
          framing,
          onState: ({ mode: m, playing: p }) => {
            setMode(m);
            setPlaying(p);
          },
          onLost: () => setState('fallback'),
        });
        scene.current = s;
        window.__signal = s;
        if (rm) s.pause();
        const initial = (params.get('mode') as SignalMode) || 'solid';
        s.setMode(MODES.includes(initial) ? initial : 'solid');
        if (stillT !== null) {
          s.pause();
          await document.fonts.ready;
          s.ascii.resize(host.clientWidth, host.clientHeight, window.devicePixelRatio || 1);
          if (params.has('p')) s.setScrollProgress(parseFloat(params.get('p')!));
          s.renderAt(stillT);
        }
        requestAnimationFrame(() => {
          setState('live');
          window.__signalReady = true;
        });
        new IntersectionObserver(([e]) => s.setVisible(e.isIntersecting), { rootMargin: '80px' }).observe(host);
        const root = scrollRoot ? document.querySelector<HTMLElement>(scrollRoot) : null;
        if (root && !rm && stillT === null) {
          const on = () => {
            const r = root.getBoundingClientRect();
            s.setScrollProgress(Math.min(1, Math.max(0, -r.top / (r.height * 0.85))));
          };
          window.addEventListener('scroll', on, { passive: true });
          on();
          offScroll = () => window.removeEventListener('scroll', on);
        }
      } catch (err) {
        console.warn('[signal] staying on the poster', err);
        host.querySelector('.signal-canvas')?.remove();
        setState('fallback');
      }
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: object) => number }).requestIdleCallback;
        if (idle && stillT === null) idle(() => void boot(), { timeout: 700 });
        else void boot();
      },
      { rootMargin: '200px' },
    );
    io.observe(figure);
    return () => {
      disposed = true;
      io.disconnect();
      offScroll?.();
      scene.current?.dispose();
      if (window.__signal === scene.current) {
        window.__signal = undefined;
        window.__signalReady = false;
      }
      scene.current = null;
      host.querySelectorAll('.signal-canvas, .signal-ascii').forEach((n) => n.remove());
    };
  }, [framing, scrollRoot]);

  const pick = (m: SignalMode) => {
    scene.current?.setMode(m);
    setAnnounce(`${m} mode`);
  };

  return (
    <figure ref={fig} className={`signal ${className}`} data-state={state} data-mode={mode} data-framing={framing}>
      <figcaption className="signal__meta mono">
        <span>{caption}</span>
        <span>{state === 'fallback' ? 'Still frame' : 'Real-time · drag me'}</span>
      </figcaption>
      <div
        ref={stage}
        className="signal__stage"
        tabIndex={state === 'live' ? 0 : -1}
        role="img"
        aria-label="THE SIGNAL: a twisted open ribbon of three interlocking arcs in bone ceramic, charcoal and brushed aluminium, with a vermilion inlay and a single machined gap. Drag or use arrow keys to rotate; space pauses; R resets."
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="signal__poster" src="/img/signal-poster.webp" alt="" width={1600} height={1400} fetchPriority={framing === 'hero' ? 'high' : 'auto'} decoding="async" />
      </div>
      {controls && (
        <div className="signal__controls">
          <div className="seg" role="group" aria-label="Render mode">
            {MODES.map((m) => (
              <button key={m} type="button" data-mode={m} aria-pressed={mode === m} onClick={() => pick(m)}>
                {m === 'ascii' ? 'ASCII' : m[0].toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
          <button type="button" className="ctl" data-play aria-pressed={!playing} onClick={() => scene.current?.toggle()}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" className="ctl" data-reset onClick={() => scene.current?.reset()}>
            Reset
          </button>
          <span className="signal__fallback-note mono">Still frame — 3D unavailable here</span>
          <span className="signal__hint mono" aria-hidden="true">
            ←→ to turn
          </span>
          <span className="sr-only" aria-live="polite">
            {announce}
          </span>
        </div>
      )}
      {peek && (
        <button type="button" className="bug-peek" aria-label="BUG suggests: try ASCII mode" onClick={() => pick(mode === 'ascii' ? 'solid' : 'ascii')}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/bug-sticker-found.svg" alt="" width={74} height={74} />
          <span className="tip" aria-hidden="true">
            {mode === 'ascii' ? 'ok, back to solid' : 'psst — try ASCII?'}
          </span>
        </button>
      )}
    </figure>
  );
}
