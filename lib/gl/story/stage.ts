/**
 * The Story stage: one WebGL context, six acts, one at a time.
 *
 * A change of chapter dissolves the outgoing act (sweep down / fade) and builds
 * the incoming one (~1.2 s). The stage never moves the page: scroll position
 * is only read, to give each act a 0..1 `progress` within its chapter.
 */
import * as THREE from 'three';
import type { StoryScene } from '@/content/story';
import { AsciiPass } from '../ascii';
import { COLORS, FrameLoop, buildSoftboxEnvironment, createRenderer, ease, monoFamily, smooth } from '../core';
import { ACT_BUILDERS, type Act } from './acts';

export type StageFrame = { x: number; y: number };

export interface StoryStageOptions {
  low?: boolean;
  reducedMotion?: boolean;
  onLost?: () => void;
}

const TRANSITION = 1.2;

export class StoryStage {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  private ascii: AsciiPass;
  private env: THREE.WebGLRenderTarget;
  private acts = new Map<StoryScene, Act>();
  private loop: FrameLoop;
  private current: StoryScene | null = null;
  private previous: StoryScene | null = null;
  private t = 1; // transition 0..1
  private age = 0;
  private time = 0;
  private progress = 0;
  private frame: StageFrame = { x: 0, y: 0 };
  private frameNow: StageFrame = { x: 0, y: 0 };
  private camZ = 5;
  private cssW = 1;
  private cssH = 1;
  private lastAscii = 0;
  private ro: ResizeObserver;
  private lost = false;
  private rm: boolean;
  private low: boolean;
  playing = true;

  constructor(private canvas: HTMLCanvasElement, private host: HTMLElement, private opts: StoryStageOptions = {}) {
    this.rm = !!opts.reducedMotion;
    this.low = !!opts.low;
    this.renderer = createRenderer(canvas, { dprCap: this.low ? 1 : 1.5 });
    this.scene.background = new THREE.Color(COLORS.deep);
    this.env = buildSoftboxEnvironment(this.renderer);
    this.scene.environment = this.env.texture;
    const key = new THREE.DirectionalLight(0xfff4ea, 1.1);
    key.position.set(-3, 3.4, 3);
    this.scene.add(key);

    this.ascii = new AsciiPass({ fontFamily: monoFamily(), bone: '#F1EEE7', signal: '#FF6949', cellAspect: 0.6, cellPx: 12, minCols: 48, maxCols: 120 });
    this.ascii.canvas.className = 'story-ascii';
    this.ascii.exposure = 1.05;
    this.ascii.gamma = 0.8;
    this.ascii.canvas.style.opacity = '0';
    host.appendChild(this.ascii.canvas);

    canvas.addEventListener('webglcontextlost', this.onLost);
    this.ro = new ResizeObserver(this.resize);
    this.ro.observe(host);
    this.resize();
    this.playing = !this.rm;
    this.loop = new FrameLoop(host, this.tick);
    this.loop.playing = this.playing;
  }

  // ---------------------------------------------------------------- API
  setScene(id: StoryScene, instant = false) {
    if (id === this.current) return;
    this.ensure(id);
    this.previous = this.current;
    this.current = id;
    this.age = 0;
    this.t = instant || this.rm || !this.previous ? 1 : 0;
    if (this.t === 1) this.previous = null;
    // warm the next act in the background so its shaders compile before it is needed
    this.loop.kick();
  }
  /** 0..1 position within the active chapter (read from scroll, never written back). */
  setProgress(p: number) {
    const v = Math.min(1, Math.max(0, p));
    if (Math.abs(v - this.progress) < 1e-3) return;
    this.progress = v;
    this.loop.kick();
  }
  /** Where the object sits in the viewport: fractions of width / height from the centre. */
  setFrame(f: StageFrame, instant = false) {
    this.frame = f;
    if (instant || this.rm) this.frameNow = { ...f };
    this.loop.kick();
  }
  play() {
    if (this.rm) return;
    this.playing = this.loop.playing = true;
    this.loop.kick();
  }
  pause() {
    this.playing = this.loop.playing = false;
  }
  /** Deterministic still (posters): act fully present, fixed time and progress. */
  renderStill(id: StoryScene, time: number, progress: number) {
    this.ensure(id);
    this.current = id;
    this.previous = null;
    this.t = 1;
    this.age = 30;
    this.time = time;
    this.progress = progress;
    this.frameNow = { ...this.frame };
    for (let i = 0; i < 90; i++) this.step(1 / 30, false);
    this.draw(true);
  }
  prewarm(ids: StoryScene[]) {
    for (const id of ids) this.ensure(id);
  }
  dispose() {
    this.loop.dispose();
    this.ro.disconnect();
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    this.acts.forEach((a) => a.dispose());
    this.env.dispose();
    this.ascii.dispose();
    this.ascii.canvas.remove();
    this.renderer.dispose();
  }

  // ---------------------------------------------------------------- internals
  private ensure(id: StoryScene) {
    if (this.acts.has(id)) return this.acts.get(id)!;
    const act = ACT_BUILDERS[id](this.low);
    act.group.visible = false;
    this.scene.add(act.group);
    this.acts.set(id, act);
    return act;
  }

  private presence(id: StoryScene) {
    if (id === this.current) return smooth(0.35, 1, this.t);
    if (id === this.previous) return 1 - smooth(0, 0.55, this.t);
    return 0;
  }

  private step(dt: number, advanceTime = true) {
    let busy = false;
    if (this.t < 1) {
      this.t = Math.min(1, this.t + dt / TRANSITION);
      busy = true;
      if (this.t >= 1) this.previous = null;
    }
    if (this.playing && advanceTime) this.time += dt;
    this.age += dt;
    const k = this.rm ? 1 : 1 - Math.pow(0.03, dt);
    this.frameNow.x += (this.frame.x - this.frameNow.x) * k;
    this.frameNow.y += (this.frame.y - this.frameNow.y) * k;
    if (Math.abs(this.frame.x - this.frameNow.x) + Math.abs(this.frame.y - this.frameNow.y) > 1e-4) busy = true;

    let targetZ = 5;
    this.acts.forEach((act, id) => {
      const p = this.presence(id);
      act.group.visible = p > 0.001;
      if (!act.group.visible && id !== this.current) return;
      if (id === this.current) targetZ = act.camZ;
      const more = act.update({ dt, time: this.time, p, age: id === this.current ? this.age : 99, progress: id === this.current ? this.progress : 0.5, rm: this.rm, playing: this.playing });
      if (more) busy = true;
    });
    this.camZ += (targetZ - this.camZ) * (this.rm ? 1 : 1 - Math.pow(0.05, dt));
    if (Math.abs(targetZ - this.camZ) > 1e-3) busy = true;
    return busy;
  }

  private tick = (dt: number) => {
    if (this.lost) return false;
    const busy = this.step(dt);
    this.draw(false);
    return busy;
  };

  private applyCamera(aspect: number) {
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 1 ? 30 / Math.max(0.62, aspect) : 30;
    this.camera.position.set(0, 0, this.camZ);
    this.camera.lookAt(0, 0, 0);
    // shift the projection, not the object: the act stays centred in its own space
    const H = 1000;
    const W = H * aspect;
    this.camera.setViewOffset(W, H, -this.frameNow.x * W, this.frameNow.y * H, W, H);
    this.camera.updateProjectionMatrix();
  }

  private draw(force: boolean) {
    if (this.lost) return;
    let asciiP = 0;
    let asciiAct: Act | null = null;
    this.acts.forEach((a, id) => {
      if (a.ascii) {
        const p = this.presence(id);
        if (p > asciiP) {
          asciiP = p;
          asciiAct = a;
        }
      }
    });
    this.ascii.canvas.style.opacity = String(ease.inOut(asciiP));
    const now = performance.now();
    if (asciiAct && asciiP > 0.001 && (force || now - this.lastAscii > 40)) {
      const vis = new Map<Act, boolean>();
      this.acts.forEach((a) => {
        vis.set(a, a.group.visible);
        a.group.visible = a === asciiAct;
      });
      this.applyCamera(this.ascii.gridAspect);
      this.ascii.render(this.renderer, this.scene, this.camera);
      this.acts.forEach((a) => (a.group.visible = vis.get(a)!));
      this.lastAscii = now;
    }
    // ascii acts are never drawn on the GL canvas
    const hidden: Act[] = [];
    this.acts.forEach((a) => {
      if (a.ascii && a.group.visible) {
        a.group.visible = false;
        hidden.push(a);
      }
    });
    this.applyCamera(this.cssW / this.cssH);
    this.renderer.render(this.scene, this.camera);
    hidden.forEach((a) => (a.group.visible = true));
  }

  private resize = () => {
    const r = this.host.getBoundingClientRect();
    this.cssW = Math.max(1, r.width);
    this.cssH = Math.max(1, r.height);
    this.renderer.setSize(this.cssW, this.cssH, false);
    this.ascii.resize(this.cssW, this.cssH, window.devicePixelRatio || 1);
    this.loop?.kick();
    if (!this.playing) this.draw(true);
  };

  private onLost = (e: Event) => {
    e.preventDefault();
    this.lost = true;
    this.loop.dispose();
    this.opts.onLost?.();
  };
}
