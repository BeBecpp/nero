'use client';

import { useEffect, useRef, useState } from 'react';
import type { StoryScene } from '@/content/story';
import type { StoryStage as Stage } from '@/lib/gl/story/stage';

export type StageChapter = { id: string; scene: StoryScene; layout: 'left' | 'right' | 'wide'; label: string };

const FRAMES = {
  left: { x: 0.24, y: 0 },
  right: { x: -0.23, y: 0 },
  wide: { x: 0.25, y: 0 },
} as const;

declare global {
  interface Window {
    __story?: Stage;
    __storyCap?: boolean;
  }
}

function hasWebGL2() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/**
 * Desktop: one sticky stage behind the chapters. It reads which chapter is at
 * the centre of the viewport and how far through it the reader is — it never
 * moves the page. Mobile has no canvas; chapters carry their own posters.
 */
export function StoryStage({ chapters }: { chapters: StageChapter[] }) {
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const [active, setActive] = useState<StageChapter>(chapters[0]);
  const [state, setState] = useState<'poster' | 'live' | 'fallback'>('poster');
  const [cap, setCap] = useState<StoryScene | null>(null);

  // which chapter is at the centre line
  useEffect(() => {
    const els = chapters.map((c) => document.querySelector<HTMLElement>(`[data-chapter="${c.id}"]`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const c = chapters.find((x) => x.id === (e.target as HTMLElement).dataset.chapter);
          if (c) setActive(c);
        }
      },
      { rootMargin: '-48% 0px -48% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [chapters]);

  // boot the canvas on desktop only, lazily
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const params = new URLSearchParams(location.search);
    const capture = params.get('storycap') as StoryScene | null;
    if (capture) setCap(capture);
    const mq = matchMedia('(min-width: 1024px)');
    let disposed = false;
    let booted = false;

    const boot = async () => {
      if (booted || disposed) return;
      booted = true;
      if (params.get('nogl') === '1' || !hasWebGL2()) {
        setState('fallback');
        return;
      }
      try {
        const [{ StoryStage: StageClass }, core] = await Promise.all([import('@/lib/gl/story/stage'), import('@/lib/gl/core')]);
        if (disposed) return;
        const canvas = document.createElement('canvas');
        canvas.className = 'story-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        el.appendChild(canvas);
        const s = new StageClass(canvas, el, {
          low: core.lowTier(),
          reducedMotion: core.prefersReducedMotion() || !!capture,
          onLost: () => setState('fallback'),
        });
        stage.current = s;
        window.__story = s;
        if (capture) {
          await document.fonts.ready;
          s.setFrame({ x: 0, y: 0 }, true);
          s.renderStill(capture, 6, 0.5);
          setState('live');
          requestAnimationFrame(() => (window.__storyCap = true));
          return;
        }
        // compile the other acts while the reader is still on the first one
        const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 400));
        idle(() => !disposed && s.prewarm(chapters.map((c) => c.scene)));
        requestAnimationFrame(() => setState('live'));
      } catch (err) {
        console.warn('[story] staying on posters', err);
        el.querySelector('.story-canvas')?.remove();
        setState('fallback');
      }
    };

    let io: IntersectionObserver | null = null;
    const arm = () => {
      if (booted) return;
      if (!capture && !mq.matches) return;
      io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          io?.disconnect();
          const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: object) => number }).requestIdleCallback;
          if (idle && !capture) idle(() => void boot(), { timeout: 900 });
          else void boot();
        },
        { rootMargin: '300px' },
      );
      io.observe(el);
    };
    arm();
    mq.addEventListener('change', arm);
    return () => {
      disposed = true;
      io?.disconnect();
      mq.removeEventListener('change', arm);
      stage.current?.dispose();
      if (window.__story === stage.current) window.__story = undefined;
      stage.current = null;
      el.querySelectorAll('.story-canvas, .story-ascii').forEach((n) => n.remove());
    };
  }, [chapters]);

  // drive the stage: scene + framing + progress
  useEffect(() => {
    const s = stage.current;
    if (!s || cap) return;
    s.setScene(active.scene);
    s.setFrame(FRAMES[active.layout]);
  }, [active, state, cap]);

  useEffect(() => {
    if (cap) return;
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = document.querySelector<HTMLElement>(`[data-chapter="${active.id}"]`);
        if (!el || !stage.current) return;
        const r = el.getBoundingClientRect();
        stage.current.setProgress((innerHeight * 0.5 - r.top) / Math.max(1, r.height));
      });
    };
    window.addEventListener('scroll', on, { passive: true });
    on();
    return () => {
      window.removeEventListener('scroll', on);
      cancelAnimationFrame(raf);
    };
  }, [active, state, cap]);

  const scene = cap ?? active.scene;
  const label = cap ? '' : active.label;
  return (
    <div className="story-stage" data-state={state} data-layout={cap ? 'cap' : active.layout} data-cap={cap ? '' : undefined} aria-hidden="true">
      <div className="story-stage__host" ref={host}>
        {chapters.map((c) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={c.scene} className="story-stage__poster" data-on={c.scene === scene ? '' : undefined} src={`/story/${c.scene}.webp`} alt="" width={1200} height={1200} loading="lazy" decoding="async" />
        ))}
      </div>
      {!cap && (
        <p className="story-stage__label mono">
          <span className="story-stage__dot" />
          {label}
          <span className="story-stage__mode">{state === 'live' ? 'real-time' : 'still frame'}</span>
        </p>
      )}
    </div>
  );
}
