/**
 * ASCII Studio engine. Renders real three.js geometry through the shared
 * AsciiPass (lib/gl/ascii.ts). Loaded with dynamic import() only.
 */
import * as THREE from 'three';
import { MarchingCubes } from 'three/examples/jsm/objects/MarchingCubes.js';
import { AsciiPass } from '../gl/ascii';
import { COLORS, FrameLoop, buildSoftboxEnvironment, createRenderer, monoFamily } from '../gl/core';
import { buildSignalGeometry } from '../gl/signal/geometry';

export type AsciiShape = 'knot' | 'signal' | 'ico' | 'gyroid';
export type AsciiMapping = 'luminance' | 'depth';

export const RAMPS = {
  classic: ' .,:-~=+*#%@',
  bourke: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  blocks: ' ░▒▓█',
  binary: ' 01',
} as const;
export type RampName = keyof typeof RAMPS;

export type AsciiParams = {
  shape: AsciiShape;
  mapping: AsciiMapping;
  ramp: RampName;
  cellPx: number;
  exposure: number;
  gamma: number;
  rim: boolean;
  playing: boolean;
};

const depthVS = `varying float vDepth; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`;
const depthFS = `uniform float uNear; uniform float uFar; varying float vDepth; void main(){ float v = 1.0 - smoothstep(uNear, uFar, vDepth); gl_FragColor = vec4(vec3(v*v), 1.0); }`;

function gyroidMesh(material: THREE.Material, res: number) {
  const mc = new MarchingCubes(res, material, false, false, 60000);
  mc.isolation = 0;
  const n = res;
  const k = 2.6 * Math.PI; // ~1.3 periods across the cube
  for (let z = 0; z < n; z++) {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const fx = (x / (n - 1)) * 2 - 1;
        const fy = (y / (n - 1)) * 2 - 1;
        const fz = (z / (n - 1)) * 2 - 1;
        const g = Math.sin(fx * k) * Math.cos(fy * k) + Math.sin(fy * k) * Math.cos(fz * k) + Math.sin(fz * k) * Math.cos(fx * k);
        const sheet = 0.42 - Math.abs(g); // thickened gyroid sheet
        const ball = 0.86 - Math.sqrt(fx * fx + fy * fy + fz * fz); // clipped to a sphere
        mc.field[x + y * n + z * n * n] = Math.min(sheet, ball * 3);
      }
    }
  }
  mc.update();
  return mc;
}

export class AsciiEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  private ascii: AsciiPass;
  private loop: FrameLoop;
  private group = new THREE.Group();
  private objects: Partial<Record<AsciiShape, THREE.Object3D>> = {};
  private env: THREE.WebGLRenderTarget;
  private bone: THREE.MeshStandardMaterial;
  private charcoal: THREE.MeshStandardMaterial;
  private alu: THREE.MeshStandardMaterial;
  private inlay: THREE.MeshStandardMaterial;
  private depthMat: THREE.ShaderMaterial;
  private rimLight: THREE.PointLight;
  private ro: ResizeObserver;
  private disposables: { dispose(): void }[] = [];
  private p: AsciiParams;
  private rot = new THREE.Euler(0.35, 0.4, 0);
  private vel = new THREE.Vector2(0, 0);
  private dragging = false;
  private needs = true;
  private lowGyroid = false;
  onFrame?: () => void;

  constructor(private host: HTMLElement, params: AsciiParams, low: boolean) {
    this.p = { ...params };
    const canvas = document.createElement('canvas');
    canvas.className = 'xp-gl xp-gl--hidden';
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);
    this.renderer = createRenderer(canvas, { dprCap: 1, antialias: false });
    this.renderer.setClearColor(COLORS.deep, 1);
    this.env = buildSoftboxEnvironment(this.renderer);
    this.scene.environment = this.env.texture;

    this.bone = new THREE.MeshStandardMaterial({ color: COLORS.bone, roughness: 0.42, metalness: 0.05 });
    this.charcoal = new THREE.MeshStandardMaterial({ color: COLORS.charcoal, roughness: 0.55, metalness: 0.1 });
    this.alu = new THREE.MeshStandardMaterial({ color: COLORS.alu, roughness: 0.28, metalness: 0.9 });
    this.inlay = new THREE.MeshStandardMaterial({ color: COLORS.signal, roughness: 0.4, emissive: COLORS.signal, emissiveIntensity: 0.35 });
    this.depthMat = new THREE.ShaderMaterial({ vertexShader: depthVS, fragmentShader: depthFS, uniforms: { uNear: { value: 4.3 }, uFar: { value: 7.2 } } });
    this.disposables.push(this.bone, this.charcoal, this.alu, this.inlay, this.depthMat, this.env);

    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(-3, 4, 4);
    this.rimLight = new THREE.PointLight(COLORS.signal, 0, 12, 1.2);
    this.rimLight.position.set(2.6, -1.2, -1.4);
    this.scene.add(key, this.rimLight, this.group);
    this.camera.position.set(0, 0, 5.8);

    this.ascii = new AsciiPass({ fontFamily: monoFamily(), bone: '#F1EEE7', signal: '#FF6949', cellAspect: 0.6, cellPx: params.cellPx, minCols: 28, maxCols: 220, ramp: RAMPS[params.ramp] });
    this.ascii.canvas.className = 'xp-ascii';
    host.appendChild(this.ascii.canvas);
    this.lowGyroid = low;

    this.ro = new ResizeObserver(this.resize);
    this.ro.observe(host);
    this.resize();
    this.apply(params);
    this.bindInput();
    this.loop = new FrameLoop(host, this.tick);
    this.loop.playing = params.playing;
    this.loop.kick();
  }

  private build(shape: AsciiShape): THREE.Object3D {
    const cached = this.objects[shape];
    if (cached) return cached;
    let obj: THREE.Object3D;
    if (shape === 'knot') {
      const g = new THREE.TorusKnotGeometry(0.82, 0.27, 220, 36, 2, 3);
      this.disposables.push(g);
      obj = new THREE.Mesh(g, this.bone);
    } else if (shape === 'ico') {
      const g = new THREE.IcosahedronGeometry(1.15, 1);
      this.disposables.push(g);
      obj = new THREE.Mesh(g, this.bone);
      (obj as THREE.Mesh).material = this.bone.clone();
      ((obj as THREE.Mesh).material as THREE.MeshStandardMaterial).flatShading = true;
      this.disposables.push((obj as THREE.Mesh).material as THREE.Material);
    } else if (shape === 'gyroid') {
      const mc = gyroidMesh(this.bone, this.lowGyroid ? 40 : 56);
      mc.scale.setScalar(1.15);
      this.disposables.push(mc.geometry);
      obj = mc;
    } else {
      const geo = buildSignalGeometry(this.lowGyroid ? 'low' : 'high');
      const grp = new THREE.Group();
      geo.arcs.forEach((a) => {
        this.disposables.push(a);
        grp.add(new THREE.Mesh(a, [this.bone, this.charcoal, this.alu]));
      });
      this.disposables.push(geo.inlay);
      geo.wire.forEach((w) => w.dispose());
      geo.seams.dispose();
      grp.add(new THREE.Mesh(geo.inlay, this.inlay));
      grp.scale.setScalar(1.25);
      obj = grp;
    }
    this.objects[shape] = obj;
    return obj;
  }

  apply(next: Partial<AsciiParams>) {
    const prev = this.p;
    this.p = { ...this.p, ...next };
    if (next.shape || !this.group.children.length) {
      this.group.clear();
      this.group.add(this.build(this.p.shape));
    }
    if (next.ramp && next.ramp !== prev.ramp) this.ascii.configure({ ramp: RAMPS[this.p.ramp] });
    if (next.cellPx && next.cellPx !== prev.cellPx) this.ascii.configure({ cellPx: this.p.cellPx });
    this.ascii.exposure = this.p.exposure;
    this.ascii.gamma = this.p.gamma;
    this.rimLight.intensity = this.p.rim ? 6 : 0;
    this.ascii.accents = true;
    if (next.playing !== undefined && this.loop) {
      this.loop.playing = this.p.playing;
    }
    this.needs = true;
    this.loop?.kick();
  }

  get text() {
    return this.ascii.lastText;
  }
  get grid() {
    return this.ascii.size;
  }

  rotateBy(dx: number, dy: number) {
    this.rot.y += dx;
    this.rot.x = THREE.MathUtils.clamp(this.rot.x + dy, -1.3, 1.3);
    this.needs = true;
    this.loop.kick();
  }

  private bindInput() {
    const h = this.host;
    h.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
  }
  private onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    this.dragging = true;
    this.host.classList.add('is-dragging');
  };
  private onMove = (e: PointerEvent) => {
    if (!this.dragging) return;
    const r = this.host.getBoundingClientRect();
    const dx = (e.movementX / r.width) * 4;
    const dy = (e.movementY / r.height) * 3;
    this.vel.set(dx, dy);
    this.rotateBy(dx, dy);
  };
  private onUp = () => {
    if (!this.dragging) return;
    this.dragging = false;
    this.host.classList.remove('is-dragging');
  };

  private tick = (dt: number) => {
    let moving = false;
    if (this.p.playing && !this.dragging) {
      this.rot.y += dt * 0.35;
      this.rot.x += Math.sin(performance.now() / 4000) * dt * 0.05;
      moving = true;
    }
    if (!this.dragging && this.vel.lengthSq() > 1e-6) {
      this.rot.y += this.vel.x * 0.9;
      this.rot.x = THREE.MathUtils.clamp(this.rot.x + this.vel.y * 0.9, -1.3, 1.3);
      this.vel.multiplyScalar(0.88);
      moving = true;
    }
    if (moving) this.needs = true;
    if (this.needs) {
      this.group.rotation.copy(this.rot);
      this.camera.aspect = this.ascii.gridAspect;
      this.camera.updateProjectionMatrix();
      this.ascii.render(this.renderer, this.scene, this.camera, this.p.mapping === 'depth' ? this.depthMat : null);
      this.needs = false;
      this.onFrame?.();
    }
    return this.vel.lengthSq() > 1e-6;
  };

  private resize = () => {
    const r = this.host.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    this.renderer.setSize(Math.min(w, 64), Math.min(h, 64), false);
    this.ascii.resize(w, h, window.devicePixelRatio || 1);
    const aspect = w / h;
    this.camera.fov = aspect < 1 ? 32 / Math.max(0.6, aspect) : 32;
    this.needs = true;
    this.loop?.kick();
  };

  /** Render one frame now (used for capture / reduced motion first frame). */
  renderNow() {
    this.needs = true;
    this.tick(0);
  }

  dispose() {
    this.loop.dispose();
    this.ro.disconnect();
    this.host.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    this.disposables.forEach((d) => d.dispose());
    this.ascii.dispose();
    this.ascii.canvas.remove();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
