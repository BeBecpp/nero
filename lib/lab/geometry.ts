/**
 * Computational geometry for the Lab playground — no dependencies.
 *   delaunay()   Bowyer–Watson incremental triangulation (simple O(n²))
 *   hull()       Andrew's monotone chain, O(n log n)
 *   voronoiCell  exact cell: rectangle clipped by bisectors to Delaunay neighbours
 *   lloyd()      move every point to its cell centroid
 */

export type Pt = { x: number; y: number };
export type Tri = { a: number; b: number; c: number; cx: number; cy: number; r2: number };
export type Rect = { x0: number; y0: number; x1: number; y1: number };

export function circumcircle(a: Pt, b: Pt, c: Pt) {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) < 1e-12) return null;
  const a2 = a.x * a.x + a.y * a.y;
  const b2 = b.x * b.x + b.y * b.y;
  const c2 = c.x * c.x + c.y * c.y;
  const cx = (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d;
  const cy = (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d;
  return { cx, cy, r2: (a.x - cx) ** 2 + (a.y - cy) ** 2 };
}

const cross = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

/** Bowyer–Watson. Returns triangles (indices into pts), counter-clockwise. */
export function delaunay(pts: Pt[]): Tri[] {
  const n = pts.length;
  if (n < 3) return [];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
  }
  const d = Math.max(maxX - minX, maxY - minY, 1) * 30;
  const mx = (minX + maxX) / 2;
  const my = (minY + maxY) / 2;
  const all: Pt[] = [...pts, { x: mx - d, y: my - d }, { x: mx + d, y: my - d }, { x: mx, y: my + d }];
  const make = (a: number, b: number, c: number): Tri | null => {
    // keep every triangle counter-clockwise (y up in maths, y down on screen — consistency is what matters)
    if (cross(all[a], all[b], all[c]) < 0) [b, c] = [c, b];
    const cc = circumcircle(all[a], all[b], all[c]);
    return cc ? { a, b, c, ...cc } : null;
  };
  let tris: Tri[] = [make(n, n + 1, n + 2)!];
  for (let i = 0; i < n; i++) {
    const p = all[i];
    const bad: Tri[] = [];
    const keep: Tri[] = [];
    for (const t of tris) {
      const dx = p.x - t.cx;
      const dy = p.y - t.cy;
      (dx * dx + dy * dy < t.r2 * (1 - 1e-12) ? bad : keep).push(t);
    }
    // boundary of the cavity = edges that belong to exactly one bad triangle
    const edges = new Map<string, [number, number] | null>();
    for (const t of bad) {
      for (const [u, v] of [[t.a, t.b], [t.b, t.c], [t.c, t.a]] as [number, number][]) {
        const k = u < v ? `${u},${v}` : `${v},${u}`;
        edges.set(k, edges.has(k) ? null : [u, v]);
      }
    }
    tris = keep;
    for (const e of edges.values()) {
      if (!e) continue;
      const t = make(e[0], e[1], i);
      if (t) tris.push(t);
    }
  }
  return tris.filter((t) => t.a < n && t.b < n && t.c < n);
}

/** Andrew's monotone chain. Returns hull vertex indices in order. */
export function hull(pts: Pt[]): number[] {
  const idx = pts.map((_, i) => i).sort((i, j) => pts[i].x - pts[j].x || pts[i].y - pts[j].y);
  if (idx.length < 3) return idx;
  const lower: number[] = [];
  for (const i of idx) {
    while (lower.length >= 2 && cross(pts[lower[lower.length - 2]], pts[lower[lower.length - 1]], pts[i]) <= 0) lower.pop();
    lower.push(i);
  }
  const upper: number[] = [];
  for (let k = idx.length - 1; k >= 0; k--) {
    const i = idx[k];
    while (upper.length >= 2 && cross(pts[upper[upper.length - 2]], pts[upper[upper.length - 1]], pts[i]) <= 0) upper.pop();
    upper.push(i);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

export function neighbours(n: number, tris: Tri[]): Set<number>[] {
  const nb = Array.from({ length: n }, () => new Set<number>());
  for (const t of tris) {
    nb[t.a].add(t.b).add(t.c);
    nb[t.b].add(t.a).add(t.c);
    nb[t.c].add(t.a).add(t.b);
  }
  return nb;
}

/** Keep the part of `poly` where (q − m)·dir ≤ 0 (Sutherland–Hodgman against one half-plane). */
function clip(poly: Pt[], m: Pt, dir: Pt): Pt[] {
  const out: Pt[] = [];
  const side = (q: Pt) => (q.x - m.x) * dir.x + (q.y - m.y) * dir.y;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const sa = side(a);
    const sb = side(b);
    if (sa <= 0) out.push(a);
    if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) {
      const t = sa / (sa - sb);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  return out;
}

/** Exact Voronoi cell of point i inside rect, from its Delaunay neighbours. */
export function voronoiCell(i: number, pts: Pt[], nb: Set<number>, r: Rect): Pt[] {
  let poly: Pt[] = [
    { x: r.x0, y: r.y0 },
    { x: r.x1, y: r.y0 },
    { x: r.x1, y: r.y1 },
    { x: r.x0, y: r.y1 },
  ];
  const p = pts[i];
  for (const j of nb) {
    const q = pts[j];
    poly = clip(poly, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, { x: q.x - p.x, y: q.y - p.y });
    if (poly.length < 3) break;
  }
  return poly;
}

export function centroid(poly: Pt[]): Pt | null {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const f = p.x * q.y - q.x * p.y;
    a += f;
    cx += (p.x + q.x) * f;
    cy += (p.y + q.y) * f;
  }
  if (Math.abs(a) < 1e-9) return null;
  return { x: cx / (3 * a), y: cy / (3 * a) };
}

/** All cells (handles n < 3: one or two points split the rect by a single bisector). */
export function voronoi(pts: Pt[], tris: Tri[], r: Rect): Pt[][] {
  const n = pts.length;
  if (n === 0) return [];
  let nb: Set<number>[];
  if (n < 3 || tris.length === 0) nb = pts.map((_, i) => new Set(pts.map((__, j) => j).filter((j) => j !== i)));
  else nb = neighbours(n, tris);
  return pts.map((_, i) => voronoiCell(i, pts, nb[i], r));
}

export function lloyd(pts: Pt[], cells: Pt[][], amount = 1): Pt[] {
  return pts.map((p, i) => {
    const c = cells[i] && cells[i].length >= 3 ? centroid(cells[i]) : null;
    return c ? { x: p.x + (c.x - p.x) * amount, y: p.y + (c.y - p.y) * amount } : p;
  });
}

export function triangleAt(q: Pt, pts: Pt[], tris: Tri[]): Tri | null {
  for (const t of tris) {
    const a = pts[t.a], b = pts[t.b], c = pts[t.c];
    const d1 = cross(a, b, q), d2 = cross(b, c, q), d3 = cross(c, a, q);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    if (!(neg && pos)) return t;
  }
  return null;
}
