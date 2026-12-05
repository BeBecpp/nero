/**
 * THE SIGNAL — procedural geometry.
 *
 * A flat ribbon swept along a trefoil path, twisted by three half-turns so its
 * bone-white face flows into its charcoal face (one-sided, like a Möbius band):
 * an idea that passes from code into an object and back into code.
 *
 * The loop is split into three arcs (the "three interlocking arcs") and left
 * open with one deliberate, slanted gap — the same diagonal break as the N in
 * the NERO mark. A small vermilion inlay sits beside the gap, echoing the
 * vermilion slash on the mark.
 *
 * Everything here is original procedural construction (no imported model).
 */
import * as THREE from 'three';

export type SignalQuality = 'high' | 'low';

export interface SignalGeometry {
  arcs: THREE.BufferGeometry[]; // groups: 0 bone face, 1 charcoal face, 2 aluminium edge/caps
  inlay: THREE.BufferGeometry;
  wire: THREE.BufferGeometry[]; // line segments per arc, attribute `s` for sweeps
  seams: THREE.BufferGeometry; // vermilion section rings at the arc joints
  triangles: number;
}

const TAU = Math.PI * 2;

// ---- the path ---------------------------------------------------------------
// (2,3) torus-knot family, flattened in depth so the front silhouette reads as
// three arcs instead of a tangle, and slightly asymmetric so it never looks
// like a stock knot primitive.
export function pathPoint(s: number, out = new THREE.Vector3()): THREE.Vector3 {
  const t = s * TAU;
  const r = 2 + 0.92 * Math.cos(3 * t);
  const x = r * Math.cos(2 * t);
  const y = r * Math.sin(2 * t);
  const z = 0.74 * Math.sin(3 * t) + 0.12 * Math.sin(t + 0.6); // asymmetry
  return out.set(x / 2.95, y / 2.95, z / 2.95);
}

interface Frame {
  p: THREE.Vector3;
  t: THREE.Vector3;
  w: THREE.Vector3; // width direction (after twist)
  n: THREE.Vector3; // face normal (after twist)
}

const HALF_TWISTS = 3; // odd → one continuous face
const dbg = (typeof window !== 'undefined' && (window as any).__signalDebug) || {};
const TWIST_PHASE: number = dbg.phase ?? 0.8;

function frameAt(s: number): Frame {
  const e = 1e-4;
  const p = pathPoint(s);
  const a = pathPoint(s - e);
  const b = pathPoint(s + e);
  const t = b.clone().sub(a).normalize();
  // second derivative → principal normal (curvature never vanishes on this path)
  const acc = a.clone().add(b).addScaledVector(p, -2);
  const N = acc.addScaledVector(t, -acc.dot(t)).normalize();
  const B = new THREE.Vector3().crossVectors(t, N).normalize();
  const phi = TWIST_PHASE + (HALF_TWISTS * Math.PI) * s;
  const c = Math.cos(phi);
  const sn = Math.sin(phi);
  const w = N.clone().multiplyScalar(c).addScaledVector(B, sn);
  const n = N.clone().multiplyScalar(-sn).addScaledVector(B, c);
  return { p, t, w, n };
}

// ---- the cross-section --------------------------------------------------------
// Stadium profile: two flat faces joined by round, bevelled edges.
interface ProfilePt {
  x: number;
  y: number;
  nx: number;
  ny: number;
  region: 0 | 1 | 2;
}

function buildProfile(halfW: number, halfT: number, faceSteps: number, edgeSteps: number) {
  const regions: ProfilePt[][] = [[], [], [], []];
  const inner = halfW - halfT;
  // top face (bone), left → right
  for (let i = 0; i <= faceSteps; i++) {
    const x = -inner + (2 * inner * i) / faceSteps;
    regions[0].push({ x, y: halfT, nx: 0, ny: 1, region: 0 });
  }
  // right edge (aluminium), top → bottom
  for (let i = 0; i <= edgeSteps; i++) {
    const a = Math.PI / 2 - (Math.PI * i) / edgeSteps;
    regions[1].push({ x: inner + halfT * Math.cos(a), y: halfT * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a), region: 2 });
  }
  // bottom face (charcoal), right → left
  for (let i = 0; i <= faceSteps; i++) {
    const x = inner - (2 * inner * i) / faceSteps;
    regions[2].push({ x, y: -halfT, nx: 0, ny: -1, region: 1 });
  }
  // left edge (aluminium), bottom → top
  for (let i = 0; i <= edgeSteps; i++) {
    const a = -Math.PI / 2 - (Math.PI * i) / edgeSteps;
    regions[3].push({ x: inner + 0 - 2 * inner + halfT * Math.cos(a), y: halfT * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a), region: 2 });
  }
  return regions;
}

export const RIBBON = { halfW: 0.106, halfT: 0.024 };
export const GAP: number = dbg.gap ?? 0.05; // fraction of loop left open
const SLANT = 0.011; // slanted cut, in loop fraction across the width

function sStart(x: number) {
  return GAP / 2 + SLANT * (x / RIBBON.halfW);
}
function sEnd(x: number) {
  return 1 - GAP / 2 + SLANT * (x / RIBBON.halfW);
}

export const ARC_BOUNDS: [number, number][] = [
  [NaN, 1 / 3],
  [1 / 3, 2 / 3],
  [2 / 3, NaN],
];

export function buildSignalGeometry(quality: SignalQuality = 'high'): SignalGeometry {
  const ringsPerArc = quality === 'high' ? 168 : 96;
  const faceSteps = quality === 'high' ? 4 : 2;
  const edgeSteps = quality === 'high' ? 7 : 4;
  const profile = buildProfile(RIBBON.halfW, RIBBON.halfT, faceSteps, edgeSteps);

  const arcs: THREE.BufferGeometry[] = [];
  const wire: THREE.BufferGeometry[] = [];
  let triangles = 0;

  for (let arc = 0; arc < 3; arc++) {
    const [a0, a1] = ARC_BOUNDS[arc];
    const pos: number[] = [];
    const nor: number[] = [];
    const sAttr: number[] = [];
    const idx: number[] = [];
    const groups: { start: number; count: number; mat: number }[] = [];
    let vbase = 0;

    const sFor = (u: number, x: number) => {
      const lo = Number.isNaN(a0) ? sStart(x) : a0;
      const hi = Number.isNaN(a1) ? sEnd(x) : a1;
      return lo + (hi - lo) * u;
    };

    // frames cached per (ring) at centreline s — profile points with slanted
    // ends use their own s, so compute frames per vertex near the ends only.
    for (const region of profile) {
      const mat = region[0].region;
      const start = idx.length;
      const cols = region.length;
      for (let r = 0; r <= ringsPerArc; r++) {
        const u = r / ringsPerArc;
        for (let c = 0; c < cols; c++) {
          const pp = region[c];
          const s = sFor(u, pp.x);
          const f = frameAt(s);
          const v = f.p.clone().addScaledVector(f.w, pp.x).addScaledVector(f.n, pp.y);
          const nn = f.w.clone().multiplyScalar(pp.nx).addScaledVector(f.n, pp.ny).normalize();
          pos.push(v.x, v.y, v.z);
          nor.push(nn.x, nn.y, nn.z);
          sAttr.push(s);
        }
      }
      for (let r = 0; r < ringsPerArc; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const i0 = vbase + r * cols + c;
          const i1 = i0 + 1;
          const i2 = i0 + cols;
          const i3 = i2 + 1;
          idx.push(i0, i2, i1, i1, i2, i3);
        }
      }
      vbase += (ringsPerArc + 1) * cols;
      groups.push({ start, count: idx.length - start, mat });
    }

    // end caps on the open ends (machined aluminium faces)
    const capAt = (u: number, flip: boolean) => {
      const start = idx.length;
      const ring: THREE.Vector3[] = [];
      for (const region of profile) for (const pp of region) {
        const s = sFor(u, pp.x);
        const f = frameAt(s);
        ring.push(f.p.clone().addScaledVector(f.w, pp.x).addScaledVector(f.n, pp.y));
      }
      const center = ring.reduce((acc, v) => acc.add(v), new THREE.Vector3()).multiplyScalar(1 / ring.length);
      const fc = frameAt(sFor(u, 0));
      const capN = fc.t.clone().multiplyScalar(flip ? 1 : -1);
      const cIdx = vbase;
      pos.push(center.x, center.y, center.z);
      nor.push(capN.x, capN.y, capN.z);
      sAttr.push(sFor(u, 0));
      for (const v of ring) {
        pos.push(v.x, v.y, v.z);
        nor.push(capN.x, capN.y, capN.z);
        sAttr.push(sFor(u, 0));
      }
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length;
        if (flip) idx.push(cIdx, cIdx + 1 + i, cIdx + 1 + j);
        else idx.push(cIdx, cIdx + 1 + j, cIdx + 1 + i);
      }
      vbase += ring.length + 1;
      groups.push({ start, count: idx.length - start, mat: 2 });
    };
    if (arc === 0) capAt(0, false);
    if (arc === 2) capAt(1, true);

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('s', new THREE.Float32BufferAttribute(sAttr, 1));
    g.setIndex(idx);
    for (const gr of groups) g.addGroup(gr.start, gr.count, gr.mat);
    g.computeBoundingSphere();
    arcs.push(g);
    triangles += idx.length / 3;

    // ---- wire: longitudinal rails + cross-section rings ----------------------
    const wpos: number[] = [];
    const ws: number[] = [];
    const railXs = [-1, -0.5, 0, 0.5, 1].map((k) => k * (RIBBON.halfW - RIBBON.halfT));
    const railSteps = ringsPerArc;
    for (const face of [1, -1]) for (const rx of railXs) {
      for (let r = 0; r < railSteps; r++) {
        for (const u of [r / railSteps, (r + 1) / railSteps]) {
          const s = sFor(u, rx);
          const f = frameAt(s);
          const v = f.p.clone().addScaledVector(f.w, rx).addScaledVector(f.n, face * RIBBON.halfT);
          wpos.push(v.x, v.y, v.z);
          ws.push(s);
        }
      }
    }
    const ringEvery = quality === 'high' ? 6 : 8;
    const flat = profile.flat();
    for (let r = 0; r <= ringsPerArc; r += ringEvery) {
      const u = r / ringsPerArc;
      for (let i = 0; i < flat.length - 1; i++) {
        for (const pp of [flat[i], flat[i + 1]]) {
          const s = sFor(u, pp.x);
          const f = frameAt(s);
          const v = f.p.clone().addScaledVector(f.w, pp.x).addScaledVector(f.n, pp.y);
          wpos.push(v.x, v.y, v.z);
          ws.push(s);
        }
      }
    }
    const wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.Float32BufferAttribute(wpos, 3));
    wg.setAttribute('s', new THREE.Float32BufferAttribute(ws, 1));
    wire.push(wg);
  }

  // ---- vermilion inlay: a short raised strip on the bone face, beside the gap
  const inlay = new THREE.BufferGeometry();
  {
    const pos: number[] = [];
    const nor: number[] = [];
    const sAttr: number[] = [];
    const idx: number[] = [];
    const steps = 40;
    const x0 = 0.18 * RIBBON.halfW;
    const x1 = 0.62 * RIBBON.halfW;
    const lift = RIBBON.halfT + 0.0016;
    const s0 = sStart(0) + 0.022;
    const s1 = s0 + 0.075;
    for (let i = 0; i <= steps; i++) {
      const s = s0 + ((s1 - s0) * i) / steps;
      const f = frameAt(s);
      for (const x of [x0, x1]) {
        const v = f.p.clone().addScaledVector(f.w, x).addScaledVector(f.n, lift);
        pos.push(v.x, v.y, v.z);
        nor.push(f.n.x, f.n.y, f.n.z);
        sAttr.push(s);
      }
    }
    for (let i = 0; i < steps; i++) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    inlay.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    inlay.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    inlay.setAttribute('s', new THREE.Float32BufferAttribute(sAttr, 1));
    inlay.setIndex(idx);
    triangles += idx.length / 3;
  }

  // ---- seams: vermilion rings at the two arc joints + both gap edges
  const seams = new THREE.BufferGeometry();
  {
    const pos: number[] = [];
    const ws: number[] = [];
    const flat = profile.flat();
    const scale = 1.06;
    for (const s of [1 / 3, 2 / 3]) {
      const f = frameAt(s);
      for (let i = 0; i < flat.length; i++) {
        const a = flat[i];
        const b = flat[(i + 1) % flat.length];
        for (const pp of [a, b]) {
          const v = f.p.clone().addScaledVector(f.w, pp.x * scale).addScaledVector(f.n, pp.y * scale);
          pos.push(v.x, v.y, v.z);
          ws.push(s);
        }
      }
    }
    seams.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    seams.setAttribute('s', new THREE.Float32BufferAttribute(ws, 1));
  }

  return { arcs, inlay, wire, seams, triangles };
}

/** Centroid of each arc — used for the arrival choreography. */
export function arcCentroid(arc: number): THREE.Vector3 {
  const [a0, a1] = ARC_BOUNDS[arc];
  const lo = Number.isNaN(a0) ? GAP / 2 : a0;
  const hi = Number.isNaN(a1) ? 1 - GAP / 2 : a1;
  const c = new THREE.Vector3();
  const n = 24;
  for (let i = 0; i <= n; i++) c.add(pathPoint(lo + ((hi - lo) * i) / n));
  return c.multiplyScalar(1 / (n + 1));
}
