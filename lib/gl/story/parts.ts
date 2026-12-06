/**
 * Procedural parts for the Story stage. Real geometry only: involute gear
 * profiles, lathed bearings and lenses, rounded housings. No imported models.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export { RoundedBoxGeometry };

/** Deterministic PRNG (so posters and live frames agree). */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

/**
 * Spur gear outline with involute flanks (20° pressure angle).
 * z teeth, module m, centred bore of radius `bore` with a keyway.
 */
export function gearShape(z: number, m: number, bore: number) {
  const r = (z * m) / 2;
  const rb = r * Math.cos((20 * Math.PI) / 180);
  const ra = r + m;
  const rf = Math.max(r - 1.25 * m, bore + m * 0.8);
  const invAng = (rr: number) => {
    if (rr <= rb) return 0;
    const a = Math.acos(rb / rr);
    return Math.tan(a) - a;
  };
  const half = Math.PI / (2 * z) + invAng(r); // half tooth angle measured at the base circle
  const radii: number[] = [rf];
  const r0 = Math.max(rf, rb);
  const steps = 5;
  for (let i = 0; i <= steps; i++) radii.push(r0 + ((ra - r0) * i) / steps);
  const theta = (rr: number) => half - invAng(rr);

  const shape = new THREE.Shape();
  let first = true;
  for (let i = 0; i < z; i++) {
    const c = (i * Math.PI * 2) / z;
    const pts: [number, number][] = [];
    for (const rr of radii) pts.push([rr, c - theta(rr)]);
    for (let k = radii.length - 1; k >= 0; k--) pts.push([radii[k], c + theta(radii[k])]);
    for (const [rr, a] of pts) {
      const x = rr * Math.cos(a);
      const y = rr * Math.sin(a);
      if (first) {
        shape.moveTo(x, y);
        first = false;
      } else shape.lineTo(x, y);
    }
  }
  shape.closePath();
  const hole = new THREE.Path();
  const segs = 28;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    // D-shaped bore: a flat at 80% of the radius keys the gear to its shaft
    const sn = Math.sin(a);
    const rr = sn > 0.8 ? (bore * 0.8) / sn : bore;
    const x = Math.cos(a) * rr;
    const y = sn * rr;
    if (i === 0) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  }
  shape.holes.push(hole);
  return { shape, r, ra };
}

export function extrude(shape: THREE.Shape, depth: number, bevel = 0.012) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 20 });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

/** Rounded rectangle plate with circular holes. */
export function plateShape(w: number, h: number, rad: number, holes: [number, number, number][]) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + rad, y);
  s.lineTo(x + w - rad, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rad);
  s.lineTo(x + w, y + h - rad);
  s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  s.lineTo(x + rad, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rad);
  s.lineTo(x, y + rad);
  s.quadraticCurveTo(x, y, x + rad, y);
  for (const [hx, hy, hr] of holes) {
    const p = new THREE.Path();
    p.absarc(hx, hy, hr, 0, Math.PI * 2, true);
    s.holes.push(p);
  }
  return s;
}

/** Lathe a profile ([radius, z] pairs) around the Z axis. */
export function lathe(profile: [number, number][], segments = 48) {
  const g = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), segments);
  g.rotateX(Math.PI / 2); // lathe axis Y → Z
  g.computeVertexNormals();
  return g;
}

/** Hex-head screw along +Z (head at the top). */
export function screw(len: number, r: number) {
  const shaft = new THREE.CylinderGeometry(r, r, len, 14, 1);
  shaft.rotateX(Math.PI / 2);
  shaft.translate(0, 0, -len / 2);
  const head = new THREE.CylinderGeometry(r * 2.1, r * 2.1, r * 1.5, 6, 1);
  head.rotateX(Math.PI / 2);
  head.translate(0, 0, (r * 1.5) / 2);
  return mergeSimple([shaft, head]);
}

/** Minimal merge (position + normal + index) to keep the addon footprint small. */
export function mergeSimple(geos: THREE.BufferGeometry[]) {
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  let base = 0;
  for (const g0 of geos) {
    const g = g0;
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
      nor.push(n.getX(i), n.getY(i), n.getZ(i));
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + base);
    else for (let i = 0; i < p.count; i++) idx.push(i + base);
    base += p.count;
    g0.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setIndex(idx);
  return out;
}

/** Writes the `s` sweep attribute (0..1) used by withSweep / lineMaterial. */
export function setSweep(g: THREE.BufferGeometry, fn: (x: number, y: number, z: number) => number) {
  const p = g.getAttribute('position');
  const s = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) s[i] = fn(p.getX(i), p.getY(i), p.getZ(i));
  g.setAttribute('s', new THREE.BufferAttribute(s, 1));
  return g;
}

/** s along an axis of the geometry's own bounding box, remapped into [lo, hi]. */
export function sweepAlong(g: THREE.BufferGeometry, axis: 'x' | 'y' | 'z', lo = 0, hi = 1, box?: THREE.Box3) {
  g.computeBoundingBox();
  const b = box ?? g.boundingBox!;
  const a0 = b.min[axis];
  const a1 = b.max[axis];
  const k = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
  return setSweep(g, (x, y, z) => {
    const v = [x, y, z][k];
    return lo + (hi - lo) * ((v - a0) / Math.max(1e-6, a1 - a0));
  });
}
