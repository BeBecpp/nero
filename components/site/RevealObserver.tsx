'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Adds .is-in to .reveal / .hand.draw elements as they enter.
 * Nothing is hidden before hydration (fast LCP on slow networks): on mount, what is already
 * on screen is marked in, then <html class="rv"> arms the fade for everything below the fold.
 */
export function RevealObserver() {
  const path = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<Element>('.reveal:not(.is-in), .hand.draw:not(.is-in)'));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const vh = window.innerHeight;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (el.classList.contains('reveal') && r.top < vh && r.bottom > 0) el.classList.add('is-in');
    }
    document.documentElement.classList.add('rv');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
