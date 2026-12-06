/**
 * Schwarzschild light bending, per pixel. Each fragment integrates a null
 * geodesic in Cartesian form, r̈ = −(3/2)·rₛ·h²·r/|r|⁵ (equivalent to the
 * photon orbit equation u'' + u = 3Mu²), against a procedural thin disk and sky.
 *
 * Artistic approximation: light paths only — no Doppler beaming, gravitational
 * redshift or disk physics. Loaded with dynamic import() only.
 */
import * as THREE from 'three';
import { FrameLoop, createRenderer } from '../gl/core';

export type Quality = 'draft' | 'normal' | 'high';
export type BlackHoleParams = {
  inclination: number; // degrees from the disk normal (90 = edge-on)
  rs: number; // Schwarzschild radius, scene units
  disk: boolean;
  sky: 'stars' | 'grid';
  quality: Quality;
  playing: boolean;
};

const Q: Record<Quality, { steps: number; k: number; scale: number }> = {
  draft: { steps: 140, k: 0.1, scale: 0.45 },
  normal: { steps: 280, k: 0.055, scale: 0.7 },
  high: { steps: 520, k: 0.03, scale: 1 },
};

const VS = `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const FS = `
precision highp float;
uniform vec2 uRes;
uniform vec3 uCam;
uniform vec3 uRight;
uniform vec3 uUp;
uniform vec3 uFwd;
uniform float uTanHalf;
uniform float uRs;
uniform float uRout;
uniform float uDisk;
uniform float uGrid;
uniform int uSteps;
uniform float uK;
uniform float uTime;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}

vec3 starLayer(vec3 d, float scale, float density) {
  vec3 q = d * scale;
  vec3 c = floor(q);
  float h = hash13(c);
  if (h < density) return vec3(0.0);
  vec3 o = vec3(hash13(c + 7.1), hash13(c + 3.7), hash13(c + 1.3));
  float dist = length(fract(q) - o);
  float b = smoothstep(0.16, 0.0, dist) * (h - density) / (1.0 - density);
  vec3 tint = mix(vec3(1.0, 0.92, 0.84), vec3(0.78, 0.84, 1.0), hash13(c + 9.9));
  return tint * b * 2.2;
}

vec3 sky(vec3 d) {
  if (uGrid > 0.5) {
    float lat = asin(clamp(d.y, -1.0, 1.0));
    float lon = atan(d.z, d.x);
    float stp = 3.14159265 / 12.0;
    float gl = abs(fract(lat / stp + 0.5) - 0.5) * stp;
    float go = abs(fract(lon / stp + 0.5) - 0.5) * stp * cos(lat);
    float w = 0.006;
    float line = max(smoothstep(w, 0.0, gl), smoothstep(w, 0.0, go));
    float eq = smoothstep(w * 1.6, 0.0, abs(lat));
    return mix(vec3(0.0), vec3(0.32, 0.31, 0.3), line) + vec3(0.6, 0.18, 0.1) * eq;
  }
  return starLayer(d, 60.0, 0.965) + starLayer(d, 150.0, 0.985) * 0.7;
}

vec4 diskColor(vec3 p) {
  float rin = 3.0 * uRs;
  float r = length(p.xz);
  float t = clamp((r - rin) / (uRout - rin), 0.0, 1.0);
  // Keplerian angular speed (visual only): ω ∝ r^-1.5
  float ang = atan(p.z, p.x) + uTime * 1.6 * pow(rin / r, 1.5);
  vec2 polar = vec2(r * 2.2, ang * 3.0);
  float n = vnoise(vec2(r * 3.1, ang * 4.0 / 3.14159)) * 0.55 + vnoise(polar * 1.7) * 0.3 + vnoise(vec2(r * 9.0, ang * 9.0)) * 0.15;
  float rings = 0.6 + 0.4 * sin(r * 6.0 + n * 5.0);
  vec3 hot = vec3(1.0, 0.94, 0.86);
  vec3 cool = vec3(1.0, 0.41, 0.29);
  vec3 col = mix(hot * 2.4, cool * 0.75, pow(t, 0.55)) * (0.45 + 0.75 * n) * rings;
  float edge = smoothstep(0.0, 0.04, t) * smoothstep(1.0, 0.7, t);
  return vec4(col, clamp(edge * (0.55 + 0.4 * n), 0.0, 0.95));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 v = normalize(uFwd + (uv.x * uRight + uv.y * uUp) * 2.0 * uTanHalf);
  vec3 x = uCam;
  vec3 hv = cross(x, v);
  float h2 = dot(hv, hv);
  vec3 col = vec3(0.0);
  float trans = 1.0;
  bool captured = false;
  for (int i = 0; i < 640; i++) {
    if (i >= uSteps) break;
    float r = length(x);
    float dt = clamp(uK * r, 0.008, 1.6);
    vec3 a = -1.5 * uRs * h2 * x / pow(r, 5.0);
    vec3 xp = x;
    v += a * dt;
    x += v * dt;
    if (uDisk > 0.5 && xp.y * x.y < 0.0) {
      float s = xp.y / (xp.y - x.y);
      vec3 p = mix(xp, x, s);
      float rr = length(p.xz);
      if (rr > 3.0 * uRs && rr < uRout) {
        vec4 dc = diskColor(p);
        col += trans * dc.rgb * dc.a;
        trans *= 1.0 - dc.a;
      }
    }
    float rn = length(x);
    if (rn < uRs) { captured = true; break; }
    if (rn > 48.0 && dot(x, v) > 0.0) break;
    if (trans < 0.02) break;
  }
  if (!captured) col += trans * sky(normalize(v));
  vec3 bg = vec3(11.0, 11.0, 13.0) / 255.0;
  vec3 m = 1.0 - exp(-col * 1.1);
  gl_FragColor = vec4(bg + m * (1.0 - bg), 1.0);
}`;

export class BlackHoleEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private mat: THREE.ShaderMaterial;
  private mesh: THREE.Mesh;
  private loop: FrameLoop;
  private ro: ResizeObserver;
  private p: BlackHoleParams;
  private az = 0.4;
  private time = 0;
  private dragging = false;
  private needs = true;
  private w = 1;
  private h = 1;
  onFrame?: () => void;

  constructor(private host: HTMLElement, params: BlackHoleParams, private low: boolean) {
    this.p = { ...params };
    const canvas = document.createElement('canvas');
    canvas.className = 'xp-gl';
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);
    this.renderer = createRenderer(canvas, { dprCap: 1, antialias: false });
    this.mat = new THREE.ShaderMaterial({
      vertexShader: VS,
      fragmentShader: FS,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uRes: { value: new THREE.Vector2(1, 1) },
        uCam: { value: new THREE.Vector3() },
        uRight: { value: new THREE.Vector3() },
        uUp: { value: new THREE.Vector3() },
        uFwd: { value: new THREE.Vector3() },
        uTanHalf: { value: Math.tan(THREE.MathUtils.degToRad(17)) },
        uRs: { value: 1 },
        uRout: { value: 11 },
        uDisk: { value: 1 },
        uGrid: { value: 0 },
        uSteps: { value: 280 },
        uK: { value: 0.055 },
        uTime: { value: 0 },
      },
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
    this.ro = new ResizeObserver(this.resize);
    this.ro.observe(host);
    this.bind();
    this.loop = new FrameLoop(host, this.tick);
    this.loop.playing = this.p.playing;
    this.resize();
  }

  apply(next: Partial<BlackHoleParams>) {
    const prevQ = this.p.quality;
    this.p = { ...this.p, ...next };
    if (next.quality && next.quality !== prevQ) this.resize();
    if (next.playing !== undefined) this.loop.playing = this.p.playing;
    this.needs = true;
    this.loop.kick();
  }

  orbit(daz: number, dinc: number) {
    this.az += daz;
    if (dinc) this.p.inclination = THREE.MathUtils.clamp(this.p.inclination + dinc, 5, 89);
    this.needs = true;
    this.loop.kick();
  }
  get inclination() {
    return this.p.inclination;
  }
  onInclination?: (deg: number) => void;

  private bind() {
    this.host.addEventListener('pointerdown', this.onDown);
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
    this.orbit((-e.movementX / r.width) * 3, (e.movementY / r.height) * 90);
    this.onInclination?.(this.p.inclination);
  };
  private onUp = () => {
    this.dragging = false;
    this.host.classList.remove('is-dragging');
  };

  private tick = (dt: number) => {
    if (this.p.playing) {
      this.time += dt;
      this.needs = true;
    }
    if (!this.needs) return false;
    this.needs = false;
    const u = this.mat.uniforms;
    const q = Q[this.low && this.p.quality === 'high' ? 'normal' : this.p.quality];
    const elev = THREE.MathUtils.degToRad(90 - this.p.inclination);
    const d = 26;
    const cam = new THREE.Vector3(Math.sin(this.az) * Math.cos(elev) * d, Math.sin(elev) * d, Math.cos(this.az) * Math.cos(elev) * d);
    const fwd = cam.clone().negate().normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    u.uCam.value.copy(cam);
    u.uFwd.value.copy(fwd);
    u.uRight.value.copy(right);
    u.uUp.value.copy(up);
    // portrait hosts: widen so the disk still fits
    const aspect = this.w / this.h;
    u.uTanHalf.value = Math.tan(THREE.MathUtils.degToRad(aspect < 1 ? 17 / Math.max(0.55, aspect) : 17));
    u.uRs.value = this.p.rs;
    u.uDisk.value = this.p.disk ? 1 : 0;
    u.uGrid.value = this.p.sky === 'grid' ? 1 : 0;
    u.uSteps.value = q.steps;
    u.uK.value = q.k;
    u.uTime.value = this.time;
    this.renderer.render(this.scene, this.cam);
    this.onFrame?.();
    return false;
  };

  private resize = () => {
    const rect = this.host.getBoundingClientRect();
    this.w = Math.max(1, rect.width);
    this.h = Math.max(1, rect.height);
    const q = Q[this.low && this.p.quality === 'high' ? 'normal' : this.p.quality];
    const scale = q.scale * Math.min(window.devicePixelRatio || 1, 1.5) * (this.low ? 0.7 : 1);
    this.renderer.setPixelRatio(scale);
    this.renderer.setSize(this.w, this.h, false);
    const buf = new THREE.Vector2();
    this.renderer.getDrawingBufferSize(buf);
    this.mat.uniforms.uRes.value.copy(buf);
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
    this.host.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    this.mesh.geometry.dispose();
    this.mat.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
