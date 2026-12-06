'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Pulls its child a few pixels toward the pointer while hovered; springs back on leave.
 * Fine pointers only, off under reduced motion. Listeners live on the element itself — nothing global, no idle work.
 */
export function Magnetic({ children, strength = 0.22, max = 7, className = '' }: { children: ReactNode; strength?: number; max?: number; className?: string }) {
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const ok = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!ok) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    const apply = () => {
      raf = 0;
      node.style.setProperty('--mx', `${tx.toFixed(2)}px`);
      node.style.setProperty('--my', `${ty.toFixed(2)}px`);
    };
    const move = (e: PointerEvent) => {
      const r = node.getBoundingClientRect();
      const clamp = (v: number) => Math.max(-max, Math.min(max, v));
      tx = clamp((e.clientX - (r.left + r.width / 2)) * strength);
      ty = clamp((e.clientY - (r.top + r.height / 2)) * strength);
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerleave', leave);
    return () => {
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
    };
  }, [strength, max]);

  return (
    <span ref={el} className={`magnet ${className}`}>
      {children}
    </span>
  );
}
