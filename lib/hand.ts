// Handwritten marginalia as real single-stroke pen paths.
// Glyph skeletons: public-domain Hershey "script simplex" data (MIT `hersheytext`).
// Every note gets a seeded wobble, baseline drift and per-letter tilt so it reads
// as one person's hand. Server-only: paths are computed at build time.
import 'server-only';
import hershey from 'hersheytext';

function rng(seed: number) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

function parse(d: string) {
  const strokes: [number, number][][] = [];
  let cur: [number, number][] | null = null;
  for (const tok of d.match(/[ML]|-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?/g) || []) {
    if (tok === 'M') { cur = []; strokes.push(cur); continue; }
    if (tok === 'L') continue;
    const [x, y] = tok.split(',').map(Number);
    cur?.push([x, y]);
  }
  return strokes;
}

export function handText(text: string, { seed = 7, size = 1, slant = -0.18, spacing = 1.68 } = {}) {
  const r = rng(seed);
  const chars = hershey.fonts.scripts.chars;
  let x = 0;
  let maxY = 0;
  const parts: string[] = [];
  const phase = r() * 10;
  for (const ch of text) {
    if (ch === ' ') { x += 9 * spacing; continue; }
    const g = chars[ch.charCodeAt(0) - 33];
    if (!g) continue;
    const tilt = (r() - 0.5) * 0.08;
    const dy = Math.sin(x / 38 + phase) * 1.1 + (r() - 0.5) * 0.9;
    const scale = 1 + (r() - 0.5) * 0.06;
    for (const stroke of parse(g.d)) {
      const pts = stroke.map(([px, py]) => {
        const lx = (px - g.o) * scale;
        const ly = (py - 16) * scale;
        const tx = lx * Math.cos(tilt) - ly * Math.sin(tilt);
        const ty = lx * Math.sin(tilt) + ly * Math.cos(tilt);
        const fx = x + g.o + tx - ty * slant + (r() - 0.5) * 0.35;
        const fy = 16 + ty + dy + (r() - 0.5) * 0.35;
        maxY = Math.max(maxY, fy);
        return `${(fx * size).toFixed(1)} ${(fy * size).toFixed(1)}`;
      });
      parts.push('M' + pts.join(' L'));
    }
    x += g.o * spacing;
  }
  return { d: parts.join(' '), width: x * size, height: (maxY + 4) * size };
}

export function handArrow([x1, y1]: [number, number], [x2, y2]: [number, number], { bow = 0.25, seed = 3, head = 12 } = {}) {
  const r = rng(seed);
  const cx = (x1 + x2) / 2 - (y2 - y1) * bow + (r() - 0.5) * 4;
  const cy = (y1 + y2) / 2 + (x2 - x1) * bow + (r() - 0.5) * 4;
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const a1 = ang + Math.PI - 0.5 + (r() - 0.5) * 0.12;
  const a2 = ang + Math.PI + 0.42 + (r() - 0.5) * 0.12;
  const f = (n: number) => n.toFixed(1);
  return `M${x1} ${y1} Q${f(cx)} ${f(cy)} ${x2} ${y2} M${f(x2 + Math.cos(a1) * head)} ${f(y2 + Math.sin(a1) * head)} L${x2} ${y2} L${f(x2 + Math.cos(a2) * head * 0.9)} ${f(y2 + Math.sin(a2) * head * 0.9)}`;
}
