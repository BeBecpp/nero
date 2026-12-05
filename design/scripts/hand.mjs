// Handwritten marginalia as real single-stroke pen paths.
// Glyph skeletons come from the public-domain Hershey "script simplex" data
// (via the MIT `hersheytext` package); every note gets a seeded wobble,
// baseline drift and per-letter tilt so it reads as one person's hand.
// This is illustration, not a webfont — the site still uses three families.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const hershey = require('hersheytext');

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function parse(d) {
  // Hershey `d` uses absolute M/L with implicit L repeats
  const strokes = [];
  let cur = null;
  for (const tok of d.match(/[ML]|-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?/g) || []) {
    if (tok === 'M') { cur = []; strokes.push(cur); continue; }
    if (tok === 'L') continue;
    const [x, y] = tok.split(',').map(Number);
    cur.push([x, y]);
  }
  return strokes;
}

/**
 * @returns {{ d: string, width: number, height: number }}
 */
export function handText(text, { seed = 7, size = 1, slant = -0.18, spacing = 1.68, font = 'scripts' } = {}) {
  const r = rng(seed);
  const chars = hershey.fonts[font].chars;
  let x = 0;
  const parts = [];
  let maxY = 0;
  const wobblePhase = r() * 10;
  for (const ch of text) {
    if (ch === ' ') { x += 9 * spacing; continue; }
    const g = chars[ch.charCodeAt(0) - 33]; // table starts at '!'
    if (!g) continue;
    const adv = g.o * spacing;
    if (ch !== ' ') {
      const tilt = (r() - 0.5) * 0.08;
      const dy = Math.sin((x / 38) + wobblePhase) * 1.1 + (r() - 0.5) * 0.9;
      const scale = 1 + (r() - 0.5) * 0.06;
      for (const stroke of parse(g.d)) {
        const pts = stroke.map(([px, py]) => {
          const lx = (px - g.o) * scale;
          const ly = (py - 16) * scale;
          // tilt about the glyph baseline, then italic slant
          const tx = lx * Math.cos(tilt) - ly * Math.sin(tilt);
          const ty = lx * Math.sin(tilt) + ly * Math.cos(tilt);
          const fx = x + g.o + tx - ty * slant + (r() - 0.5) * 0.35;
          const fy = 16 + ty + dy + (r() - 0.5) * 0.35;
          maxY = Math.max(maxY, fy);
          return [fx * size, fy * size];
        });
        parts.push('M' + pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(' L'));
      }
    }
    x += adv;
  }
  return { d: parts.join(' '), width: x * size, height: (maxY + 4) * size };
}

/** A hand-drawn arrow: a gently bowed stroke plus a two-flick head. */
export function handArrow([x1, y1], [x2, y2], { bow = 0.25, seed = 3, head = 12 } = {}) {
  const r = rng(seed);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const cx = mx - dy * bow + (r() - 0.5) * 4;
  const cy = my + dx * bow + (r() - 0.5) * 4;
  const shaft = `M${x1} ${y1} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`;
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const a1 = ang + Math.PI - 0.5 + (r() - 0.5) * 0.12;
  const a2 = ang + Math.PI + 0.42 + (r() - 0.5) * 0.12;
  const h1 = `M${(x2 + Math.cos(a1) * head).toFixed(1)} ${(y2 + Math.sin(a1) * head).toFixed(1)} L${x2} ${y2} L${(x2 + Math.cos(a2) * head * 0.9).toFixed(1)} ${(y2 + Math.sin(a2) * head * 0.9).toFixed(1)}`;
  return `${shaft} ${h1}`;
}

/** Inline SVG for a note (+ optional arrow), stroke-animatable via .hand. */
export function noteSVG({ text, seed, size = 1, arrow, color = '#FF6949', strokeWidth = 2.2, label, className = '', pad = 6, box }) {
  const t = handText(text, { seed, size });
  const w = box?.[0] ?? t.width + pad * 2;
  const h = box?.[1] ?? t.height + pad * 2;
  const arrowPath = arrow ? `<path pathLength="1" d="${handArrow(arrow.from, arrow.to, arrow)}"/>` : '';
  return `<svg class="hand ${className}" viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${label ?? text}"><g transform="translate(${pad} ${pad})"><path pathLength="1" d="${t.d}"/></g>${arrowPath}</svg>`;
}
