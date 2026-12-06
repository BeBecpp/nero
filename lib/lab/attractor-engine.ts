/**
 * Strange attractor renderer: CPU RK4 particles → three.js Points, accumulated
 * into a half-float buffer that decays every frame (the trail), then
 * tone-mapped onto the page colour. Loaded with dynamic import() only.
 */
import * as THREE from 'three';
import { FrameLoop, createRenderer } from '../gl/core';
import { rng } from './env';
import { SYSTEMS, defaults, integrate, type SystemId } from './attractors';
import { bindDrag } from './drag';

export type AttractorParams = {
  system: SystemId;
  values: Record<string, number>;
  count: number;
  timeScale: number;
  trail: number; // 0 = no trail, 0.97 = long trails
  seed: number;
  /** spread: particles start along one long trajectory (the shape at once); cube: all start in a tiny cube (watch chaos pull them apart). */
  start: 'spread' | 'cube';
  playing: boolean;
};

/** Simulated time per real second, per system, at timeScale 1. */
const RATE: Record<SystemId, number> = { lorenz: 0.45, aizawa: 1.4, thomas: 4 };

const pointsVS = `
attribute float aSpeed;
uniform float uSize;
uniform float uVmax;
varying float vT;
void main() {
  vT = clamp(aSpeed / uVmax, 0.0, 1.0);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize / -mv.z;
}`;
const pointsFS = `
uniform vec3 uBone;
uniform vec3 uSignal;
uniform float uGain;
varying float vT;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c);
  if (d > 0.25) discard;
  float a = smoothstep(0.25, 0.0, d);
  vec3 col = mix(uBone, uSignal, smoothstep(0.35, 0.95, vT));
  gl_FragColor = vec4(col * a * uGain, 1.0);
}`;
const quadVS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const fadeFS = `uniform float uKeep; void main(){ gl_FragColor = vec4(vec3(uKeep), 1.0); }`;
const blitFS = `
uniform sampler2D uTex;
uniform vec3 uBg;
varying vec2 vUv;
void main(){
  vec3 acc = texture2D(uTex, vUv).rgb;
  vec3 m = 1.0 - exp(-acc * 1.25);
  gl_FragColor = vec4(uBg + m * (1.0 - uBg), 1.0);
}`;

export class AttractorEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  private loop: FrameLoop;
  private ro: ResizeObserver;
  private rt: THREE.WebGLRenderTarget;
  private geo = new THREE.BufferGeometry();
  private mat: THREE.ShaderMaterial;
  private points: THREE.Points;
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private quadScene = new THREE.Scene();
  private quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private fadeMat: THREE.ShaderMaterial;
  private blitMat: THREE.ShaderMaterial;
  private raw = new Float32Array(0);
  private world = new Float32Array(0);
  private speed = new Float32Array(0);
  private p: AttractorParams;
  private az = -0.62; // Lorenz lobes sit on the x = y diagonal: start side-on to them
  private el = 0.28;
  private dist = 4.6;
  private dragging = false;
  private zoomK = 1;
  private unbind: () => void = () => {};
  private escaped: number[] = [];
  private rand = rng(1);
  private clearNext = true;
  private needs = true;
  onFrame?: () => void;

  constructor(private host: HTMLElement, params: AttractorParams) {
    this.p = { ...params, values: { ...params.values } };
    const canvas = document.createElement('canvas');
    canvas.className = 'xp-gl';
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);
    this.renderer = createRenderer(canvas, { dprCap: 1.5, antialias: false });
    this.renderer.autoClear = false;
    // Half-float trails fade smoothly; older mobile GPUs (some iOS Safari versions) cannot render
    // to half float, so fall back to 8-bit, where very faint trails may linger slightly longer.
    const ext = this.renderer.extensions;
    const half = ext.has('EXT_color_buffer_half_float') || ext.has('EXT_color_buffer_float');
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false });

    this.mat = new THREE.ShaderMaterial({
      vertexShader: pointsVS,
      fragmentShader: pointsFS,
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uSize: { value: 9 },
        uVmax: { value: 1 },
        uGain: { value: 0.3 },
        uBone: { value: new THREE.Color(0.93, 0.9, 0.86) },
        uSignal: { value: new THREE.Color(1.0, 0.36, 0.22) },
      },
    });
    this.points = new THREE.Points(this.geo, this.mat);
    this.points.frustumCulled = false;
    this.scene.add(this.points);

    this.fadeMat = new THREE.ShaderMaterial({
      vertexShader: quadVS,
      fragmentShader: fadeFS,
      uniforms: { uKeep: { value: 0.9 } },
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.ZeroFactor,
      blendDst: THREE.SrcColorFactor,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    });
    this.blitMat = new THREE.ShaderMaterial({ vertexShader: quadVS, fragmentShader: blitFS, uniforms: { uTex: { value: this.rt.texture }, uBg: { value: new THREE.Vector3(11 / 255, 11 / 255, 13 / 255) } }, depthTest: false, depthWrite: false });
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);

    this.reseed();
    this.ro = new ResizeObserver(this.resize);
    this.ro.observe(host);
    this.resize();
    this.bind();
    this.loop = new FrameLoop(host, this.tick);
    this.loop.playing = this.p.playing;
    this.loop.kick();
  }

  private get sys() {
    return SYSTEMS[this.p.system];
  }

  reseed(seed = this.p.seed) {
    this.p.seed = seed;
    this.rand = rng(seed);
    const n = this.p.count;
    this.raw = new Float32Array(n * 3);
    this.world = new Float32Array(n * 3);
    this.speed = new Float32Array(n);
    if (this.p.start === 'spread') this.spread();
    else for (let i = 0; i < n; i++) this.place(i);
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.world, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('aSpeed', new THREE.BufferAttribute(this.speed, 1).setUsage(THREE.DynamicDrawUsage));
    if (this.p.start === 'spread') this.advance(0.001, 1);
    this.toWorld();
    this.clearNext = true;
    this.needs = true;
  }

  private place(i: number) {
    const s = this.sys;
    const r = this.rand;
    this.raw[i * 3] = s.seed[0] + (r() - 0.5) * s.seedSpread;
    this.raw[i * 3 + 1] = s.seed[1] + (r() - 0.5) * s.seedSpread;
    this.raw[i * 3 + 2] = s.seed[2] + (r() - 0.5) * s.seedSpread;
  }

  /** One long trajectory, sampled: every particle starts on the attractor. */
  private spread() {
    const s = this.sys;
    const n = this.p.count;
    const one = new Float32Array([s.seed[0] + (this.rand() - 0.5) * s.seedSpread, s.seed[1] + (this.rand() - 0.5) * s.seedSpread, s.seed[2] + (this.rand() - 0.5) * s.seedSpread]);
    const sp = new Float32Array(1);
    const esc: number[] = [];
    const span = { lorenz: { transient: 20, total: 60 }, aizawa: { transient: 30, total: 150 }, thomas: { transient: 100, total: 1200 } }[s.id];
    integrate(s, this.p.values, one, sp, s.h, Math.ceil(span.transient / s.h), esc); // drop the transient
    esc.length = 0;
    const gap = Math.max(1, Math.round(span.total / (n * s.h)));
    for (let i = 0; i < n; i++) {
      integrate(s, this.p.values, one, sp, s.h, gap, esc);
      if (esc.length) {
        esc.length = 0;
        one.set(s.seed);
      }
      this.raw[i * 3] = one[0] + (this.rand() - 0.5) * 1e-3;
      this.raw[i * 3 + 1] = one[1] + (this.rand() - 0.5) * 1e-3;
      this.raw[i * 3 + 2] = one[2] + (this.rand() - 0.5) * 1e-3;
    }
  }

  private advance(simTime: number, maxSteps = 8) {
    const s = this.sys;
    const steps = Math.min(maxSteps * 20, Math.max(1, Math.ceil(simTime / s.h)));
    const h = simTime / steps;
    this.escaped.length = 0;
    integrate(s, this.p.values, this.raw, this.speed, h, steps, this.escaped);
    for (const i of this.escaped) this.place(i);
  }

  private toWorld() {
    const s = this.sys;
    const [cx, cy, cz] = s.centre;
    const k = s.scale;
    const n = this.p.count;
    for (let i = 0; i < n; i++) {
      // system z is "up": map (x, y, z) → (x, z, y)
      this.world[i * 3] = (this.raw[i * 3] - cx) * k;
      this.world[i * 3 + 1] = (this.raw[i * 3 + 2] - cz) * k;
      this.world[i * 3 + 2] = (this.raw[i * 3 + 1] - cy) * k;
    }
    (this.geo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    (this.geo.getAttribute('aSpeed') as THREE.BufferAttribute).needsUpdate = true;
  }

  apply(next: Partial<AttractorParams>) {
    const prev = this.p;
    this.p = { ...this.p, ...next, values: { ...(next.values ?? this.p.values) } };
    if (next.system && next.system !== prev.system) {
      this.p.values = next.values ?? defaults(SYSTEMS[next.system]);
      this.reseed();
    } else if ((next.count && next.count !== prev.count) || (next.seed !== undefined && next.seed !== prev.seed) || (next.start && next.start !== prev.start)) {
      this.reseed();
    }
    if (next.trail !== undefined) this.clearNext = true;
    if (next.playing !== undefined) this.loop.playing = this.p.playing;
    this.needs = true;
    this.loop.kick();
  }

  orbit(daz: number, del: number) {
    this.az += daz;
    this.el = THREE.MathUtils.clamp(this.el + del, -1.2, 1.2);
    this.clearNext = true;
    this.needs = true;
    this.loop.kick();
  }

  private bind() {
    this.unbind = bindDrag(this.host, {
      onStart: () => {
        this.dragging = true;
        this.host.classList.add('is-dragging');
      },
      onDrag: (dx, dy, r) => this.orbit((-dx / r.width) * 4, (dy / r.height) * 2.5),
      onPinch: (k) => this.zoom(k),
      onEnd: () => {
        this.dragging = false;
        this.host.classList.remove('is-dragging');
      },
    });
  }

  /** k > 1 moves the camera closer. */
  zoom(k: number) {
    this.zoomK = THREE.MathUtils.clamp(this.zoomK * k, 0.6, 2.4);
    this.clearNext = true;
    this.needs = true;
    this.loop.kick();
  }

  private tick = (dt: number) => {
    const s = this.sys;
    if (this.p.playing) {
      this.advance(RATE[s.id] * this.p.timeScale * dt);
      this.toWorld();
      if (!this.dragging) this.az += dt * 0.08;
      this.needs = true;
    }
    if (!this.needs) return false;
    this.needs = false;

    const d = this.dist / this.zoomK;
    this.camera.position.set(Math.sin(this.az) * Math.cos(this.el) * d, Math.sin(this.el) * d, Math.cos(this.az) * Math.cos(this.el) * d);
    this.camera.lookAt(0, 0, 0);

    const r = this.renderer;
    const px = r.getPixelRatio();
    this.mat.uniforms.uVmax.value = s.vmax;
    this.mat.uniforms.uSize.value = 7.5 * px * (this.p.count > 9000 ? 0.8 : 1);
    const keep = this.p.playing ? this.p.trail : 0;
    // brightness compensation: long trails accumulate ~1/(1-keep) frames
    this.mat.uniforms.uGain.value = (0.85 * Math.max(0.06, 1 - keep)) * Math.sqrt(6000 / this.p.count);

    r.setRenderTarget(this.rt);
    if (this.clearNext || keep <= 0) {
      r.setClearColor(0x000000, 1);
      r.clear();
      this.clearNext = false;
    } else {
      this.fadeMat.uniforms.uKeep.value = keep;
      this.quad.material = this.fadeMat;
      r.render(this.quadScene, this.quadCam);
    }
    r.render(this.scene, this.camera);
    r.setRenderTarget(null);
    this.quad.material = this.blitMat;
    r.render(this.quadScene, this.quadCam);
    this.onFrame?.();
    return false;
  };

  private resize = () => {
    const rect = this.host.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    this.renderer.setSize(w, h, false);
    const px = this.renderer.getPixelRatio();
    this.rt.setSize(Math.round(w * px), Math.round(h * px));
    this.camera.aspect = w / h;
    this.dist = w / h < 1 ? 4.6 / Math.max(0.55, w / h) : 4.6;
    this.camera.updateProjectionMatrix();
    this.clearNext = true;
    this.needs = true;
    this.loop?.kick();
  };

  renderNow() {
    this.needs = true;
    this.tick(0);
  }

  dispose() {
    this.loop.dispose();
    this.ro.disconnect();
    this.unbind();
    this.geo.dispose();
    this.mat.dispose();
    this.fadeMat.dispose();
    this.blitMat.dispose();
    this.quad.geometry.dispose();
    this.rt.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
