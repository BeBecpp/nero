'use client';

import { useEffect, useState } from 'react';

export type LabEnv = { ready: boolean; gl: boolean; reduced: boolean; low: boolean };

/** Client capabilities, resolved after mount (the server render assumes nothing). */
export function useLabEnv(needsGL = true): LabEnv {
  const [env, setEnv] = useState<LabEnv>({ ready: false, gl: false, reduced: false, low: false });
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    let gl = false;
    if (needsGL && q.get('nogl') !== '1') {
      try {
        gl = !!document.createElement('canvas').getContext('webgl2');
      } catch {
        gl = false;
      }
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || q.get('rm') === '1';
    const coarse = matchMedia('(pointer: coarse)').matches;
    const low = q.get('q') === 'low' || (q.get('q') !== 'high' && ((coarse && innerWidth < 768) || (navigator.hardwareConcurrency || 8) <= 2));
    setEnv({ ready: true, gl, reduced, low });
  }, [needsGL]);
  return env;
}

/** Deterministic PRNG (mulberry32) so a seed reproduces the same layout. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** True when the key event comes from a field or native control that needs the key itself. */
export function fromField(e: { target: EventTarget | null }) {
  const t = e.target as HTMLElement | null;
  if (!t || !t.tagName) return false;
  const tag = t.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || t.isContentEditable;
}
