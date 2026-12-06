/**
 * The six acts of BECOMING NERO. Each one exists for a reason in the story:
 *   assembly  — The Spark: taking things apart to see how they work
 *   lattice   — The Hacker Mindset: a system as a graph, one vermilion path through it
 *   rig       — From Code to Reality: a two-camera rig built from wire into matter
 *   attractor — The Rabbit Hole: a deterministic system that never repeats
 *   ribbon    — The Founder: a heavy lattice slimming into one light ribbon
 *   signal    — Still Building: the signature
 *
 * Every act reports `presence` 0..1: meshes build in/out through the shared
 * sweep (with its vermilion edge), lines and points fade.
 */
import * as THREE from 'three';
import type { StoryScene } from '@/content/story';
import { COLORS, clamp01, ease, lineMaterial, smooth, withSweep, type SweepUniforms } from '../core';
import { arcCentroid, buildSignalGeometry } from '../signal/geometry';
import { RoundedBoxGeometry, extrude, gearShape, lathe, plateShape, rng, screw, setSweep, sweepAlong } from './parts';

export type ActFrame = { dt: number; time: number; p: number; age: number; progress: number; rm: boolean; playing: boolean };

export interface Act {
  id: StoryScene;
  group: THREE.Group;
  /** Rendered through the ASCII pass instead of the GL canvas. */
  ascii?: boolean;
  camZ: number;
  update(f: ActFrame): boolean;
  dispose(): void;
}

type Disposable = { dispose(): void };

const newSweep = (): SweepUniforms => ({ uSolid: { value: 1.01 }, uEdge: { value: new THREE.Color(COLORS.signal) } });
const sweepValue = (p: number) => (p >= 0.999 ? 1.01 : -0.01 + p * 1.02);

function materials(sw: SweepUniforms, bag: Disposable[]) {
  const m = {
    alu: withSweep(new THREE.MeshPhysicalMaterial({ color: COLORS.alu, roughness: 0.28, metalness: 1 }), sw),
    darkMetal: withSweep(new THREE.MeshPhysicalMaterial({ color: 0x2a2a2e, roughness: 0.35, metalness: 0.85 }), sw),
    bone: withSweep(new THREE.MeshPhysicalMaterial({ color: COLORS.bone, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28, sheen: 0.2 }), sw),
    charcoal: withSweep(new THREE.MeshPhysicalMaterial({ color: COLORS.charcoal, roughness: 0.42, metalness: 0.2, clearcoat: 0.85, clearcoatRoughness: 0.18 }), sw),
    signal: withSweep(new THREE.MeshPhysicalMaterial({ color: COLORS.signal, roughness: 0.36, emissive: COLORS.signal, emissiveIntensity: 0.2, clearcoat: 0.6 }), sw),
    glass: withSweep(new THREE.MeshPhysicalMaterial({ color: 0x0c0e16, roughness: 0.05, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.6, sheenColor: new THREE.Color(COLORS.optics) }), sw),
  };
  bag.push(...Object.values(m));
  return m;
}

// ============================================================ S1 — assembly
export function assemblyAct(low: boolean): Act {
  const bag: Disposable[] = [];
  const sw = newSweep();
  const M = materials(sw, bag);
  const group = new THREE.Group();
  const axis = new THREE.Group(); // local Z is the explode axis
  group.add(axis);

  type Part = { obj: THREE.Object3D; z: number; dz: number; spin?: number };
  const parts: Part[] = [];
  let n = 0;
  const total = 15;
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, dz: number, spin?: number) => {
    // each part builds in its turn: s = (index + local height) / total
    const i = n++;
    sweepAlong(geo, 'z', i / total, (i + 0.95) / total);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    axis.add(mesh);
    parts.push({ obj: mesh, z, dz, spin });
    bag.push(geo);
    return mesh;
  };

  const C = 0.935 / 2; // half centre distance (24T + 10T, m = 0.055)
  const A: [number, number] = [-C + 0.12, 0];
  const B: [number, number] = [C + 0.12, 0];
  const holes: [number, number, number][] = [
    [A[0], A[1], 0.075],
    [B[0], B[1], 0.075],
    [-1.02, -0.5, 0.035],
    [1.26, -0.5, 0.035],
    [-1.02, 0.5, 0.035],
    [1.26, 0.5, 0.035],
  ];
  const plate = plateShape(2.62, 1.36, 0.16, holes);

  // below: motor can → bottom plate; above: bearings, gears, top plate, horn, screws
  const can = lathe([[0, -0.32], [0.2, -0.32], [0.23, -0.29], [0.23, 0.12], [0.16, 0.14], [0.05, 0.14], [0.05, 0.2], [0, 0.2]], low ? 28 : 48);
  add(can, M.darkMetal, B[0], B[1], -0.34, -0.85);
  add(extrude(plate, 0.07), M.charcoal, 0.12, 0, 0, -0.32);
  const bearing = (x: number, y: number, z: number, dz: number) => {
    add(lathe([[0.075, -0.03], [0.13, -0.03], [0.13, 0.03], [0.075, 0.03]], 40), M.alu, x, y, z, dz);
    add(lathe([[0.05, -0.028], [0.07, -0.028], [0.07, 0.028], [0.05, 0.028]], 32), M.alu, x, y, z, dz + 0.42);
  };
  bearing(A[0], A[1], 0.08, 0.15);
  bearing(B[0], B[1], 0.08, 0.15);
  const big = gearShape(24, 0.055, 0.05);
  const small = gearShape(10, 0.055, 0.05);
  const gBig = add(extrude(big.shape, 0.11), M.bone, A[0], A[1], 0.2, 0.62, 1);
  const gSmall = add(extrude(small.shape, 0.11), M.alu, B[0], B[1], 0.2, 0.62, -2.4);
  gSmall.rotation.z = Math.PI / 10; // mesh the teeth when assembled
  const shaft = (x: number, y: number, dz: number) => {
    const g = new THREE.CylinderGeometry(0.05, 0.05, 0.62, low ? 12 : 20);
    g.rotateX(Math.PI / 2);
    return add(g, M.alu, x, y, 0.12, dz);
  };
  shaft(A[0], A[1], 1.0);
  shaft(B[0], B[1], 1.0);
  add(extrude(plate, 0.06), M.bone, 0.12, 0, 0.36, 1.28);
  // servo horn — the single vermilion part
  const horn = new THREE.Shape();
  horn.absarc(0, 0, 0.11, Math.PI / 2, (3 * Math.PI) / 2, false);
  horn.lineTo(0.42, -0.05);
  horn.absarc(0.42, 0, 0.05, -Math.PI / 2, Math.PI / 2, false);
  horn.lineTo(0, 0.11);
  const hornHole = new THREE.Path();
  hornHole.absarc(0.3, 0, 0.018, 0, Math.PI * 2, true);
  horn.holes.push(hornHole);
  add(extrude(horn, 0.035, 0.008), M.signal, A[0], A[1], 0.46, 1.62, 1);
  for (const [hx, hy] of holes.slice(2)) add(screw(0.42, 0.028), M.alu, hx + 0.12, hy, 0.42, 1.9);

  axis.rotation.set(-1.08, 0, 0.5);
  axis.scale.setScalar(0.6);
  axis.position.set(-0.08, -0.12, 0);

  let spin = 0;
  let ex = 0.6;
  return {
    id: 'assembly',
    group,
    camZ: 5.1,
    update(f) {
      sw.uSolid.value = sweepValue(f.p);
      const target = f.rm ? 0.75 : 0.35 + 0.65 * smooth(0.05, 0.75, f.progress);
      const before = ex;
      ex += (target - ex) * (f.dt ? 1 - Math.pow(0.04, f.dt) : 1);
      if (f.playing && !f.rm) spin += f.dt * 0.35;
      for (const p of parts) {
        p.obj.position.z = p.z + p.dz * ease.inOut(ex) * 0.62;
        if (p.spin) p.obj.rotation.z = spin * p.spin + (p.spin < 0 ? Math.PI / 10 : 0);
      }
      gBig.rotation.z = spin;
      gSmall.rotation.z = -spin * 2.4 + Math.PI / 10;
      if (f.playing && !f.rm) axis.rotation.z = 0.5 + f.time * 0.03;
      return Math.abs(ex - before) > 1e-4;
    },
    dispose() {
      bag.forEach((d) => d.dispose());
    },
  };
}

// ============================================================ S2 — lattice (ASCII)
export function latticeAct(low: boolean): Act {
  const bag: Disposable[] = [];
  const group = new THREE.Group();
  const N = 4;
  const r = rng(404);
  const pts: THREE.Vector3[] = [];
  const at = (i: number, j: number, k: number) => i * N * N + j * N + k;
  const sp = 1.55 / (N - 1);
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++)
      for (let k = 0; k < N; k++) pts.push(new THREE.Vector3((i - (N - 1) / 2) * sp + (r() - 0.5) * 0.12, (j - (N - 1) / 2) * sp + (r() - 0.5) * 0.12, (k - (N - 1) / 2) * sp + (r() - 0.5) * 0.12));

  // the vermilion path: a monotone walk from one corner to the opposite one
  const path: number[] = [];
  let c = [0, 0, 0];
  path.push(at(0, 0, 0));
  while (c[0] + c[1] + c[2] < 3 * (N - 1)) {
    const opts = [0, 1, 2].filter((d) => c[d] < N - 1);
    const d = opts[Math.floor(r() * opts.length)];
    c = c.slice();
    c[d]++;
    path.push(at(c[0], c[1], c[2]));
  }
  const onPath = new Set(path);
  const pathEdge = new Set<string>();
  for (let i = 1; i < path.length; i++) pathEdge.add(`${Math.min(path[i - 1], path[i])}-${Math.max(path[i - 1], path[i])}`);

  const edges: [number, number][] = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++)
      for (let k = 0; k < N; k++) {
        const a = at(i, j, k);
        // a sparse network, not a crystal: keep ~half the links, always keep the path
        const link = (b: number) => {
          const key = `${Math.min(a, b)}-${Math.max(a, b)}`;
          if (pathEdge.has(key) || r() < 0.5) edges.push([a, b]);
        };
        if (i < N - 1) link(at(i + 1, j, k));
        if (j < N - 1) link(at(i, j + 1, k));
        if (k < N - 1) link(at(i, j, k + 1));
      }
  const matte = new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.85 });
  const red = new THREE.MeshStandardMaterial({ color: COLORS.signal, roughness: 0.6, emissive: COLORS.signal, emissiveIntensity: 0.55 });
  bag.push(matte, red);
  const nodeGeo = new THREE.IcosahedronGeometry(0.12, 2);
  const edgeGeo = new THREE.CylinderGeometry(0.028, 0.028, 1, 8, 1);
  bag.push(nodeGeo, edgeGeo);
  const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, count: number) => {
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, count));
    m.count = count;
    group.add(m);
    bag.push(m);
    return m;
  };
  const nodesW = mk(nodeGeo, matte, pts.length - path.length);
  const nodesR = mk(nodeGeo, red, path.length);
  const edgesR = mk(edgeGeo, red, path.length - 1);
  const edgesW = mk(edgeGeo, matte, edges.length - (path.length - 1));
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  let wi = 0;
  let ri = 0;
  pts.forEach((p, i) => {
    m4.makeTranslation(p.x, p.y, p.z);
    if (onPath.has(i)) nodesR.setMatrixAt(ri++, m4.clone().scale(new THREE.Vector3(1.35, 1.35, 1.35)));
    else nodesW.setMatrixAt(wi++, m4);
  });
  wi = 0;
  ri = 0;
  for (const [a, b] of edges) {
    const pa = pts[a];
    const pb = pts[b];
    const mid = pa.clone().add(pb).multiplyScalar(0.5);
    const dir = pb.clone().sub(pa);
    q.setFromUnitVectors(up, dir.clone().normalize());
    const red = pathEdge.has(`${Math.min(a, b)}-${Math.max(a, b)}`);
    m4.compose(mid, q, new THREE.Vector3(red ? 1.5 : 1, dir.length(), red ? 1.5 : 1));
    if (red) edgesR.setMatrixAt(ri++, m4);
    else edgesW.setMatrixAt(wi++, m4);
  }
  group.rotation.set(0.5, 0.6, 0);

  return {
    id: 'lattice',
    group,
    ascii: true,
    camZ: 6.3,
    update(f) {
      group.scale.setScalar(0.86 + 0.14 * f.p);
      if (f.playing && !f.rm) {
        group.rotation.y = 0.6 + f.time * 0.12;
        group.rotation.x = 0.5 + Math.sin(f.time * 0.21) * 0.12;
      }
      group.rotation.z = f.progress * 0.5;
      return false;
    },
    dispose() {
      bag.forEach((d) => d.dispose());
    },
  };
}

// ============================================================ S3 — rig (wire → solid)
export function rigAct(low: boolean): Act {
  const bag: Disposable[] = [];
  const sw = newSweep();
  const lineU = { uSolid: sw.uSolid, uWire: { value: 0 } };
  const M = materials(sw, bag);
  const wireMat = lineMaterial(COLORS.bone, 0.5, lineU, true);
  bag.push(wireMat);
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);

  type P = { geo: THREE.BufferGeometry; mat: THREE.Material; m: THREE.Matrix4; holder: THREE.Object3D };
  const list: P[] = [];
  const box = new THREE.Box3();
  const place = (geo: THREE.BufferGeometry, mat: THREE.Material, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0], holder: THREE.Object3D = root) => {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1));
    list.push({ geo, mat, m, holder });
  };

  // tripod: three legs from the head down to the floor, column, head, crossbar
  const top = new THREE.Vector3(0, -0.86, 0);
  const upV = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const foot = new THREE.Vector3(Math.cos(a) * 0.62, -2.0, Math.sin(a) * 0.62);
    const d = top.clone().sub(foot);
    const g = new THREE.CylinderGeometry(0.02, 0.03, d.length(), 10);
    const q0 = new THREE.Quaternion().setFromUnitVectors(upV, d.clone().normalize());
    const e = new THREE.Euler().setFromQuaternion(q0);
    const mid = top.clone().add(foot).multiplyScalar(0.5);
    place(g, M.alu, [mid.x, mid.y, mid.z], [e.x, e.y, e.z]);
    place(new THREE.SphereGeometry(0.04, 12, 8), M.darkMetal, [foot.x, foot.y, foot.z]);
  }
  place(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 14), M.alu, [0, -0.45, 0]);
  place(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 20), M.darkMetal, [0, -0.86, 0]);
  place(new RoundedBoxGeometry(0.22, 0.12, 0.22, 3, 0.03), M.charcoal, [0, -0.06, 0]);
  const bar = new THREE.CylinderGeometry(0.028, 0.028, 1.7, 14);
  place(bar, M.alu, [0, 0.03, 0], [0, 0, Math.PI / 2]);

  // two cameras on the bar, each on its own pan holder
  const cams: THREE.Object3D[] = [];
  const tallies: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const h = new THREE.Group();
    h.position.set(side * 0.62, 0.06, 0);
    root.add(h);
    cams.push(h);
    place(new RoundedBoxGeometry(0.5, 0.32, 0.3, 3, 0.04), M.charcoal, [0, 0.2, 0], [0, 0, 0], h);
    place(new RoundedBoxGeometry(0.18, 0.05, 0.12, 2, 0.02), M.darkMetal, [0, 0.39, -0.02], [0, 0, 0], h);
    place(lathe([[0, 0], [0.11, 0], [0.12, 0.04], [0.12, 0.2], [0.135, 0.22], [0.135, 0.3], [0.1, 0.31], [0, 0.31]], low ? 24 : 40), M.darkMetal, [0, 0.2, 0.15], [0, 0, 0], h);
    place(new THREE.CircleGeometry(0.098, 32), M.glass, [0, 0.2, 0.462], [0, 0, 0], h);
    const tally = new THREE.SphereGeometry(0.022, 12, 8);
    place(tally, M.charcoal, [0.17, 0.31, 0.15], [0, 0, 0], h);
  }

  // bake transforms, compute a common bottom → top sweep, build meshes + edges
  const baked: { g: THREE.BufferGeometry; holder: THREE.Object3D; mat: THREE.Material }[] = [];
  for (const p of list) {
    const g = p.geo;
    g.applyMatrix4(p.m);
    const hp = p.holder === root ? new THREE.Vector3() : p.holder.position;
    g.computeBoundingBox();
    box.union(g.boundingBox!.clone().translate(hp));
    baked.push({ g, holder: p.holder, mat: p.mat });
  }
  const sFn = (hp: THREE.Vector3) => (x: number, y: number, z: number) => clamp01((y + hp.y - box.min.y) / (box.max.y - box.min.y)) * 0.94 + (x + hp.x + 1) * 0.02 + z * 0.01;
  for (const b of baked) {
    const hp = b.holder === root ? new THREE.Vector3() : b.holder.position;
    setSweep(b.g, sFn(hp));
    const mesh = new THREE.Mesh(b.g, b.mat);
    b.holder.add(mesh);
    const eg = new THREE.EdgesGeometry(b.g, 28);
    setSweep(eg, sFn(hp));
    b.holder.add(new THREE.LineSegments(eg, wireMat));
    bag.push(b.g, eg);
    if (b.g.type === 'SphereGeometry' && b.holder !== root) tallies.push(mesh);
  }
  const tallyOn = new THREE.MeshStandardMaterial({ color: COLORS.signal, emissive: COLORS.signal, emissiveIntensity: 1.4 });
  const tallyOff = new THREE.MeshStandardMaterial({ color: 0x3a1a14, roughness: 0.6 });
  bag.push(tallyOn, tallyOff);

  root.rotation.set(0.12, -0.55, 0);
  root.scale.setScalar(0.8);
  root.position.y = 0.62;

  let solid = 0;
  return {
    id: 'rig',
    group,
    camZ: 5.7,
    update(f) {
      // wire first, then matter rises from the feet to the lenses
      const build = f.rm ? 1 : smooth(0.35, 2.8, f.age);
      const target = Math.min(build, f.p);
      solid = target;
      sw.uSolid.value = solid >= 0.999 ? 1.01 : -0.01 + solid * 1.02;
      lineU.uWire.value = f.p > 0.001 ? Math.min(1, f.p * 1.2) : 0;
      // the deterministic director: the tally (and the active camera) alternates every 4 s
      const active = f.rm ? 0 : Math.floor(f.time / 4) % 2;
      tallies.forEach((t, i) => (t.material = solid > 0.98 ? (i === active ? tallyOn : tallyOff) : tallyOff));
      cams.forEach((c, i) => {
        const aim = i === active ? (i === 0 ? 0.18 : -0.18) : 0;
        c.rotation.y += (aim - c.rotation.y) * (f.dt ? 1 - Math.pow(0.1, f.dt) : 1);
      });
      root.rotation.y = -0.55 + f.progress * 0.5 + (f.rm ? 0 : Math.sin(f.time * 0.15) * 0.06);
      return build < 1 && f.p > 0;
    },
    dispose() {
      bag.forEach((d) => d.dispose());
    },
  };
}

// ============================================================ S4 — attractor
export function attractorAct(low: boolean): Act {
  const bag: Disposable[] = [];
  const count = low ? 2400 : 6000;
  const sigma = 10;
  const rho = 28;
  const beta = 8 / 3;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  // a long trajectory sampled once → every particle starts on the attractor
  let x = 0.1;
  let y = 0;
  let z = 0;
  const h = 0.005;
  const step = () => {
    const dx = sigma * (y - x);
    const dy = x * (rho - z) - y;
    const dz = x * y - beta * z;
    x += dx * h;
    y += dy * h;
    z += dz * h;
  };
  for (let i = 0; i < 2000; i++) step();
  const bone = new THREE.Color(COLORS.bone);
  const red = new THREE.Color(COLORS.signal);
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < (low ? 3 : 2); k++) step();
    pos.set([x, y, z], i * 3);
    const c = i % 61 === 0 ? red : bone;
    col.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uOpacity: { value: 0 }, uScale: { value: 1 }, uPx: { value: 1 } },
    vertexShader: `
      attribute vec3 color;
      varying vec3 vColor;
      varying float vFade;
      uniform float uPx;
      void main() {
        vColor = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFade = 1.0 - smoothstep(4.2, 6.4, -mv.z);
        gl_PointSize = uPx * (color.g < 0.6 ? 4.0 : 2.6) * (4.6 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vFade;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = dot(c, c);
        if (d > 0.25) discard;
        float a = smoothstep(0.25, 0.0, d);
        gl_FragColor = vec4(vColor, uOpacity * a * (0.35 + 0.65 * vFade));
        #include <colorspace_fragment>
      }`,
  });
  bag.push(geo, mat);
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  const holder = new THREE.Group();
  holder.add(points);
  points.position.set(0, 0, -25);
  holder.scale.setScalar(1 / 22);
  holder.rotation.x = -Math.PI / 2; // Lorenz z → up: the butterfly faces the viewer
  const group = new THREE.Group();
  group.add(holder);
  group.rotation.set(0.12, 0, 0);

  return {
    id: 'attractor',
    group,
    camZ: 5.0,
    update(f) {
      mat.uniforms.uOpacity.value = f.p;
      mat.uniforms.uPx.value = Math.min(window.devicePixelRatio || 1, 1.5);
      if (f.playing && !f.rm && f.p > 0) {
        const hh = f.dt * 0.32;
        for (let i = 0; i < count; i++) {
          const o = i * 3;
          const px = pos[o];
          const py = pos[o + 1];
          const pz = pos[o + 2];
          pos[o] = px + sigma * (py - px) * hh;
          pos[o + 1] = py + (px * (rho - pz) - py) * hh;
          pos[o + 2] = pz + (px * py - beta * pz) * hh;
        }
        geo.attributes.position.needsUpdate = true;
        group.rotation.y = Math.sin(f.time * 0.06) * 0.16;
      }
      group.rotation.x = 0.12 + f.progress * 0.3;
      return false;
    },
    dispose() {
      bag.forEach((d) => d.dispose());
    },
  };
}

// ============================================================ S5 — ribbon
export function ribbonAct(low: boolean): Act {
  const bag: Disposable[] = [];
  const rows = low ? 8 : 12;
  const colsN = low ? 8 : 11;
  const strands = rows * colsN;
  const M = low ? 90 : 150;
  const mid = Math.floor(strands / 2);
  const centre = (u: number, out: THREE.Vector3) => out.set((u - 0.5) * 3.3, 0.32 * Math.sin(u * Math.PI * 2 + 0.4), 0.45 * Math.cos(u * Math.PI * 1.4));
  const across = (u: number, out: THREE.Vector3) => {
    const tw = 0.3 + u * Math.PI * 0.9;
    return out.set(0, Math.cos(tw), Math.sin(tw));
  };
  const merged: number[] = [];
  const spread: number[] = [];
  const along: number[] = [];
  const accent: number[] = [];
  const rung: number[] = [];
  const c = new THREE.Vector3();
  const w = new THREE.Vector3();
  const pushPt = (j: number, u: number, isRung: number) => {
    const row = Math.floor(j / colsN);
    const col = j % colsN;
    const order = (row * colsN + col) / (strands - 1); // flatten the grid into one band
    centre(u, c);
    across(u, w);
    const a = (order - 0.5) * 0.36;
    merged.push(c.x + w.x * a, c.y + w.y * a, c.z + w.z * a);
    const gy = (row / (rows - 1) - 0.5) * 1.9;
    const gz = (col / (colsN - 1) - 0.5) * 1.9;
    spread.push((u - 0.5) * 3.3, gy + 0.06 * Math.sin(u * 9 + col), gz + 0.06 * Math.cos(u * 7 + row));
    along.push(u);
    accent.push(j === mid && !isRung ? 1 : 0);
    rung.push(isRung);
  };
  for (let j = 0; j < strands; j++)
    for (let i = 0; i < M - 1; i++) {
      pushPt(j, i / (M - 1), 0);
      pushPt(j, (i + 1) / (M - 1), 0);
    }
  // lattice rungs between grid neighbours (they disappear as it slims)
  for (let k = 0; k <= 12; k++) {
    const u = k / 12;
    for (let j = 0; j < strands; j++) {
      const row = Math.floor(j / colsN);
      const col = j % colsN;
      if (col < colsN - 1) {
        pushPt(j, u, 1);
        pushPt(j + 1, u, 1);
      }
      if (row < rows - 1) {
        pushPt(j, u, 1);
        pushPt(j + colsN, u, 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(merged, 3));
  geo.setAttribute('spread', new THREE.Float32BufferAttribute(spread, 3));
  geo.setAttribute('along', new THREE.Float32BufferAttribute(along, 1));
  geo.setAttribute('accent', new THREE.Float32BufferAttribute(accent, 1));
  geo.setAttribute('rung', new THREE.Float32BufferAttribute(rung, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uMerge: { value: 0 }, uOpacity: { value: 0 }, uTime: { value: 0 } },
    vertexShader: `
      attribute vec3 spread;
      attribute float along;
      attribute float accent;
      attribute float rung;
      uniform float uMerge;
      uniform float uTime;
      varying float vAccent;
      varying float vRung;
      varying float vPulse;
      varying float vDepth;
      void main() {
        // strands converge from the far end first, like weight leaving the system
        float k = clamp(uMerge * 1.6 - (1.0 - along) * 0.6, 0.0, 1.0);
        k = k * k * (3.0 - 2.0 * k);
        vec3 p = mix(spread, position, k);
        vAccent = accent;
        vRung = rung;
        vPulse = exp(-pow((fract(uTime * 0.08) * 1.4 - 0.2 - along) * 9.0, 2.0)) * uMerge;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uMerge;
      uniform float uOpacity;
      varying float vAccent;
      varying float vRung;
      varying float vPulse;
      varying float vDepth;
      void main() {
        vec3 bone = vec3(0.925, 0.905, 0.87);
        vec3 red = vec3(1.0, 0.41, 0.29);
        float fog = 1.0 - smoothstep(4.0, 6.2, vDepth);
        float a = mix(0.16, 0.34, uMerge) * (0.4 + 0.6 * fog);
        if (vRung > 0.5) a *= (1.0 - smoothstep(0.0, 0.5, uMerge)) * 0.7;
        a += vPulse * 0.35;
        vec3 col = mix(bone, red, vAccent);
        if (vAccent > 0.5) a = mix(0.5, 0.95, uMerge);
        gl_FragColor = vec4(col, a * uOpacity);
        #include <colorspace_fragment>
      }`,
  });
  bag.push(geo, mat);
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  const group = new THREE.Group();
  group.add(lines);
  group.rotation.set(0.25, -0.35, 0.05);
  group.scale.setScalar(0.44);

  let merge = 0;
  return {
    id: 'ribbon',
    group,
    camZ: 4.8,
    update(f) {
      const target = f.rm ? 1 : Math.max(smooth(0.5, 4.2, f.age) * 0.82, smooth(0.15, 0.85, f.progress));
      const before = merge;
      merge += (target - merge) * (f.dt ? 1 - Math.pow(0.05, f.dt) : 1);
      mat.uniforms.uMerge.value = merge;
      mat.uniforms.uOpacity.value = f.p;
      if (f.playing && !f.rm) {
        mat.uniforms.uTime.value = f.time;
        group.rotation.y = -0.35 + Math.sin(f.time * 0.12) * 0.12;
      }
      return Math.abs(merge - before) > 1e-4;
    },
    dispose() {
      bag.forEach((d) => d.dispose());
    },
  };
}

// ============================================================ S6 — signal
export function signalAct(low: boolean): Act {
  const bag: Disposable[] = [];
  const sw = newSweep();
  const bone = withSweep(new THREE.MeshPhysicalMaterial({ color: COLORS.bone, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28, sheen: 0.2, sheenRoughness: 0.6 }), sw);
  const charcoal = withSweep(new THREE.MeshPhysicalMaterial({ color: COLORS.charcoal, roughness: 0.42, metalness: 0.2, clearcoat: 0.85, clearcoatRoughness: 0.18 }), sw);
  const alu = withSweep(new THREE.MeshPhysicalMaterial({ color: COLORS.alu, roughness: 0.3, metalness: 1.0 }), sw);
  const inlayMat = withSweep(new THREE.MeshPhysicalMaterial({ color: COLORS.signal, roughness: 0.36, emissive: COLORS.signal, emissiveIntensity: 0.18, clearcoat: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), sw);
  bag.push(bone, charcoal, alu, inlayMat);
  const geo = buildSignalGeometry(low ? 'low' : 'high');
  const spin = new THREE.Group();
  const arcs: THREE.Group[] = [];
  const offs: THREE.Vector3[] = [];
  for (let i = 0; i < 3; i++) {
    const h = new THREE.Group();
    h.add(new THREE.Mesh(geo.arcs[i], [bone, charcoal, alu]));
    if (i === 0) h.add(new THREE.Mesh(geo.inlay, inlayMat));
    spin.add(h);
    arcs.push(h);
    offs.push(arcCentroid(i).normalize());
    bag.push(geo.arcs[i], geo.wire[i]);
  }
  bag.push(geo.inlay, geo.seams);
  const group = new THREE.Group();
  group.add(spin);
  group.rotation.set(-0.5, 0.18, 0.08);

  return {
    id: 'signal',
    group,
    camZ: 6.0,
    update(f) {
      sw.uSolid.value = sweepValue(f.p);
      // the three arcs come together as it builds
      const k = ease.outCubic(f.p);
      arcs.forEach((a, i) => a.position.copy(offs[i]).multiplyScalar((1 - k) * 0.25));
      const idle = f.rm ? 0 : f.time;
      spin.rotation.z = 2.08 + (idle * Math.PI * 2) / 36 + f.progress * 0.4;
      return false;
    },
    dispose() {
      bag.forEach((d) => d.dispose());
    },
  };
}

export const ACT_BUILDERS: Record<StoryScene, (low: boolean) => Act> = {
  assembly: assemblyAct,
  lattice: latticeAct,
  rig: rigAct,
  attractor: attractorAct,
  ribbon: ribbonAct,
  signal: signalAct,
};
