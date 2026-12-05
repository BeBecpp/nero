/**
 * THE SIGNAL — real-time scene.
 *
 * One canvas, one object, three honest render modes of the same geometry:
 *   solid — studio-lit ceramic / charcoal / brushed aluminium + vermilion inlay
 *   wire  — the construction lines of the same sweep (rails + section rings)
 *   ascii — the solid frame re-sampled into a glyph grid (see ascii.ts)
 */
import * as THREE from 'three';
import { AsciiPass } from './ascii';
import { arcCentroid, buildSignalGeometry, type SignalQuality } from './geometry';

export type SignalMode = 'solid' | 'wire' | 'ascii';

export interface SignalOptions {
  quality?: SignalQuality;
  reducedMotion?: boolean;
  dprCap?: number;
  startTime?: number; // seconds; > 1.2 skips the arrival
  framing?: 'hero' | 'square';
  onState?: (s: { mode: SignalMode; playing: boolean }) => void;
  onLost?: () => void;
}

const COLORS = {
  deep: 0x0b0b0d, // = page canvas, so the sculpture floats with no visible box
  bone: 0xece7de,
  charcoal: 0x19191c,
  alu: 0xc4c6cb,
  signal: 0xff6949,
};

const ease = {
  outExpo: (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  outCubic: (x: number) => 1 - Math.pow(1 - x, 3),
  inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function buildSoftboxEnvironment(renderer: THREE.WebGLRenderer) {
  // Studio built from emissive cards: one large softbox key, a dim fill, a
  // thin rim strip behind, and a faint warm floor bounce. No HDRI download.
  const env = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(14, 14, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0x0e0e10), side: THREE.BackSide }),
  );
  env.add(room);
  const card = (w: number, h: number, intensity: number, pos: [number, number, number], tint = 0xffffff) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(intensity), side: THREE.DoubleSide }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  card(4.2, 2.6, 6.0, [-3.2, 3.4, 3.0], 0xfff6ec); // key softbox, warm-neutral
  card(2.4, 2.4, 0.55, [3.6, 0.2, 2.4], 0xf0f2ff); // fill
  card(6.5, 0.3, 12.0, [0.8, 2.4, -3.4]); // rim strip
  card(0.3, 5.0, 5.0, [3.9, -1.2, -2.2], 0xfff0e8); // right rim
  card(0.18, 4.0, 4.0, [-4.2, -0.5, -1.5]); // edge kicker
  card(8, 8, 0.22, [0, -5.5, 0], 0xffe3d6); // floor bounce
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(env, 0.035);
  pmrem.dispose();
  env.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
  });
  return rt;
}

/** Adds an `s` sweep to a standard material: fragments past uSolid are cut. */
function withSweep<T extends THREE.Material>(mat: T, uniforms: { uSolid: { value: number }; uEdge: { value: THREE.Color } }) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSolid = uniforms.uSolid;
    shader.uniforms.uEdge = uniforms.uEdge;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float s;\nvarying float vS;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = s;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vS;\nuniform float uSolid;\nuniform vec3 uEdge;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vS > uSolid) discard;')
      .replace(
        '#include <dithering_fragment>',
        '#include <dithering_fragment>\nfloat edgeBand = 1.0 - smoothstep(0.0, 0.006, uSolid - vS);\nif (uSolid < 0.999) gl_FragColor.rgb = mix(gl_FragColor.rgb, uEdge * 1.6, edgeBand);',
      );
  };
  return mat;
}

function lineMaterial(color: number, opacity: number, uniforms: { uSolid: { value: number }; uWire: { value: number } }, invert: boolean) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uSolid: uniforms.uSolid,
      uWire: uniforms.uWire,
    },
    vertexShader: `
      attribute float s;
      varying float vS;
      varying float vDepth;
      void main() {
        vS = s;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uSolid;
      uniform float uWire;
      varying float vS;
      varying float vDepth;
      void main() {
        ${invert ? 'if (vS < uSolid) discard;' : ''}
        float fog = 1.0 - smoothstep(3.6, 5.6, vDepth);
        gl_FragColor = vec4(uColor, uOpacity * uWire * (0.28 + 0.72 * fog));
        #include <colorspace_fragment>
      }`,
  });
}

export class SignalScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  readonly ascii: AsciiPass;
  readonly triangles: number;

  private root = new THREE.Group(); // pointer tilt + user rotation
  private spin = new THREE.Group(); // idle turn
  private arcs: THREE.Object3D[] = [];
  private arcOffsets: THREE.Vector3[] = [];
  private arcMeshes: THREE.Mesh[] = [];
  private solidMats: THREE.Material[] = [];
  private asciiMats: THREE.Material[] = [];
  private wireGroup = new THREE.Group();
  private env: THREE.WebGLRenderTarget;
  private disposables: { dispose(): void }[] = [];

  private sweep = { uSolid: { value: 1 }, uEdge: { value: new THREE.Color(COLORS.signal) } };
  private lineU = { uSolid: this.sweep.uSolid, uWire: { value: 0 } };

  private mode: SignalMode = 'solid';
  private modeFrom: SignalMode = 'solid';
  private modeT = 1; // 0..1 transition progress
  private playing = true;
  private time = 0;
  private lastNow = 0;
  private raf = 0;
  private visible = true;
  private scroll = 0;
  private pointer = new THREE.Vector2();
  private tilt = new THREE.Vector2();
  private user = { yaw: 0, pitch: 0, vyaw: 0, vpitch: 0, targetYaw: 0, targetPitch: 0 };
  private dragging = false;
  private lastAsciiAt = 0;
  private cssW = 1;
  private cssH = 1;
  private lost = false;

  constructor(private canvas: HTMLCanvasElement, private host: HTMLElement, private opts: SignalOptions = {}) {
    const quality = opts.quality ?? 'high';
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.dprCap ?? 2));
    this.scene.background = new THREE.Color(COLORS.deep);

    this.env = buildSoftboxEnvironment(this.renderer);
    this.scene.environment = this.env.texture;

    const key = new THREE.DirectionalLight(0xfff4ea, 1.1);
    key.position.set(-3, 3.4, 3);
    this.scene.add(key);

    // ---- materials (three slots + inlay)
    const bone = withSweep(new THREE.MeshPhysicalMaterial({ color: COLORS.bone, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28, sheen: 0.2, sheenRoughness: 0.6 }), this.sweep);
    const charcoal = withSweep(new THREE.MeshPhysicalMaterial({ color: COLORS.charcoal, roughness: 0.42, metalness: 0.2, clearcoat: 0.85, clearcoatRoughness: 0.18 }), this.sweep);
    const alu = withSweep(new THREE.MeshPhysicalMaterial({ color: COLORS.alu, roughness: 0.3, metalness: 1.0 }), this.sweep);
    const inlayMat = withSweep(new THREE.MeshPhysicalMaterial({ color: COLORS.signal, roughness: 0.36, emissive: COLORS.signal, emissiveIntensity: 0.18, clearcoat: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), this.sweep);
    this.disposables.push(bone, charcoal, alu, inlayMat);

    // matte stand-ins used only for the ASCII sample: glyph density should
    // follow the form (diffuse shading), not chrome reflections of a black room
    const matteBone = withSweep(new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.85 }), this.sweep);
    const matteCharcoal = withSweep(new THREE.MeshStandardMaterial({ color: 0x77777c, roughness: 0.9 }), this.sweep);
    const matteAlu = withSweep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), this.sweep);
    this.solidMats = [bone, charcoal, alu];
    this.asciiMats = [matteBone, matteCharcoal, matteAlu];
    this.disposables.push(matteBone, matteCharcoal, matteAlu);

    const geo = buildSignalGeometry(quality);
    this.triangles = geo.triangles;
    const wireMat = lineMaterial(COLORS.bone, 0.42, this.lineU, true);
    const seamMat = lineMaterial(COLORS.signal, 1.0, this.lineU, false);
    this.disposables.push(wireMat, seamMat);

    for (let i = 0; i < 3; i++) {
      const holder = new THREE.Group();
      const mesh = new THREE.Mesh(geo.arcs[i], this.solidMats);
      this.arcMeshes.push(mesh);
      holder.add(mesh);
      const lines = new THREE.LineSegments(geo.wire[i], wireMat);
      holder.add(lines);
      if (i === 0) holder.add(new THREE.Mesh(geo.inlay, inlayMat));
      this.disposables.push(geo.arcs[i], geo.wire[i]);
      this.arcs.push(holder);
      this.arcOffsets.push(arcCentroid(i).normalize());
      this.spin.add(holder);
    }
    this.disposables.push(geo.inlay, geo.seams);
    const seams = new THREE.LineSegments(geo.seams, seamMat);
    this.wireGroup.add(seams);
    this.spin.add(this.wireGroup);

    this.root.add(this.spin);
    this.root.rotation.set(-0.62, 0.18, 0.08);
    this.scene.add(this.root);

    // ---- ascii pass
    this.ascii = new AsciiPass({ fontFamily: '"IBM Plex Mono", ui-monospace, monospace', bone: '#F1EEE7', signal: '#FF6949', cellAspect: 0.6 });
    host.appendChild(this.ascii.canvas);

    this.time = opts.startTime ?? (opts.reducedMotion ? 2 : 0);
    this.bind();
    this.resize();
    this.applyModeVisuals();
  }

  // ---------------------------------------------------------------- public API
  setMode(mode: SignalMode) {
    if (mode === this.mode) return;
    this.modeFrom = this.mode;
    this.mode = mode;
    this.modeT = this.opts.reducedMotion ? 1 : 0;
    this.emit();
    this.kick();
  }
  getMode() {
    return this.mode;
  }
  play() {
    this.playing = true;
    this.emit();
    this.kick();
  }
  pause() {
    this.playing = false;
    this.emit();
  }
  toggle() {
    if (this.playing) this.pause();
    else this.play();
  }
  isPlaying() {
    return this.playing;
  }
  reset() {
    this.user.targetYaw = 0;
    this.user.targetPitch = 0;
    this.user.vyaw = this.user.vpitch = 0;
    this.setMode('solid');
    this.kick();
  }
  rotateBy(dyaw: number, dpitch: number) {
    this.user.targetYaw += dyaw;
    this.user.targetPitch = THREE.MathUtils.clamp(this.user.targetPitch + dpitch, -1.1, 1.1);
    this.kick();
  }
  setScrollProgress(p: number) {
    this.scroll = clamp01(p);
    this.kick();
  }
  setVisible(v: boolean) {
    this.visible = v;
    if (v) this.kick();
  }
  /** Deterministic frame for captures: render exactly the state at time t. */
  renderAt(t: number) {
    this.time = t;
    this.modeT = 1;
    this.update(0);
    this.draw(true);
  }
  /** Deterministic frame mid-transition between two modes (for films/storyboards). */
  renderBlend(t: number, from: SignalMode, to: SignalMode, k: number) {
    this.time = t;
    this.modeFrom = from;
    this.mode = to;
    this.modeT = Math.min(1, Math.max(0, k));
    this.update(0);
    this.draw(true);
  }
  asciiText() {
    return this.ascii.lastText;
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.unbind();
    this.disposables.forEach((d) => d.dispose());
    this.env.dispose();
    this.ascii.dispose();
    this.ascii.canvas.remove();
    this.renderer.dispose();
  }

  // ---------------------------------------------------------------- internals
  private emit() {
    this.opts.onState?.({ mode: this.mode, playing: this.playing });
  }

  private kick() {
    if (this.raf || this.lost) return;
    this.lastNow = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  private loop = (now: number) => {
    this.raf = 0;
    const dt = Math.min(0.05, (now - this.lastNow) / 1000);
    this.lastNow = now;
    const animating = this.update(dt);
    this.draw(false, now);
    const shouldContinue = this.visible && !document.hidden && (animating || this.playing || this.dragging);
    if (shouldContinue) this.raf = requestAnimationFrame(this.loop);
  };

  /** Advance state. Returns true while something is still settling. */
  private update(dt: number) {
    const rm = !!this.opts.reducedMotion;
    if (this.playing && !rm) this.time += dt;
    const t = this.time;
    let settling = false;

    // arrival: three arcs settle from separated positions (0.35–1.1 s)
    for (let i = 0; i < 3; i++) {
      const k = ease.outExpo(clamp01((t - 0.35 - i * 0.07) / 0.75));
      const off = (1 - k);
      this.arcs[i].position.copy(this.arcOffsets[i]).multiplyScalar(off * 0.3);
      this.arcs[i].rotation.set(off * 0.5 * (i - 1), off * 0.35, off * 0.6 * (i === 1 ? -1 : 1));
      this.arcs[i].scale.setScalar(0.86 + 0.14 * k);
      if (k < 1 && t < 1.3) settling = true;
    }
    this.wireGroup.visible = t > 1.05;

    // idle: slow turn about the knot axis + 10 s breathe
    const idle = Math.max(0, t - 1.1);
    this.spin.rotation.z = 2.08 + (idle * Math.PI * 2) / 36; // starts on the composed hero view
    const breathe = Math.sin((idle * Math.PI * 2) / 10);
    this.spin.scale.setScalar(1 + 0.008 * breathe);
    this.spin.position.y = 0.012 * breathe;

    // user rotation (drag / keys) with damping
    const u = this.user;
    if (!this.dragging) {
      u.targetYaw += u.vyaw * dt * 60;
      u.targetPitch += u.vpitch * dt * 60;
      u.vyaw *= Math.pow(0.9, dt * 60);
      u.vpitch *= Math.pow(0.9, dt * 60);
    }
    const damp = 1 - Math.pow(0.0008, dt || 1);
    u.yaw += (u.targetYaw - u.yaw) * damp;
    u.pitch += (u.targetPitch - u.pitch) * damp;
    if (Math.abs(u.targetYaw - u.yaw) > 1e-4 || Math.abs(u.vyaw) > 1e-4) settling = true;

    // pointer tilt, limited to 6°
    const maxTilt = THREE.MathUtils.degToRad(6);
    const tx = rm ? 0 : this.pointer.y * maxTilt;
    const ty = rm ? 0 : this.pointer.x * maxTilt;
    this.tilt.x += (tx - this.tilt.x) * (dt ? 1 - Math.pow(0.02, dt) : 1);
    this.tilt.y += (ty - this.tilt.y) * (dt ? 1 - Math.pow(0.02, dt) : 1);
    if (Math.abs(tx - this.tilt.x) > 1e-4) settling = true;

    const sc = this.scroll;
    const B = (window as any).__signalDebug || {};
    this.root.rotation.set((B.rx ?? -0.5) + this.tilt.x + u.pitch + sc * 0.35, (B.ry ?? 0.18) + this.tilt.y + u.yaw, B.rz ?? 0.08);

    // mode transition 300 ms
    if (this.modeT < 1) {
      this.modeT = Math.min(1, this.modeT + dt / 0.3);
      settling = true;
    }
    this.applyModeVisuals();

    // chapter transition: pull back and open into line traces
    const baseZ = this.opts.framing === 'square' ? 4.75 : 4.55;
    this.camera.position.set(0, 0, baseZ + ease.inOut(sc) * 1.5);
    this.camera.lookAt(0, 0, 0);
    return settling;
  }

  private applyModeVisuals() {
    const k = ease.inOut(this.modeT);
    const solidFor = (m: SignalMode) => (m === 'wire' ? 0 : 1);
    let solid = THREE.MathUtils.lerp(solidFor(this.modeFrom), solidFor(this.mode), k);
    // scroll opens the ribbon into its construction lines
    const scrollOpen = smooth(0.12, 0.9, this.scroll);
    solid = Math.min(solid, 1 - scrollOpen);
    // the sweep runs along the ribbon; slightly over-range so ends fully clear
    this.sweep.uSolid.value = solid >= 1 ? 1.01 : -0.01 + solid * 1.02;
    const wireVis = Math.max(1 - solid, 0);
    this.lineU.uWire.value = wireVis > 0.001 ? Math.min(1, wireVis * 1.2 + 0.25) : 0;

    // ascii crossfade (CSS opacity on the two canvases)
    const asciiFor = (m: SignalMode) => (m === 'ascii' ? 1 : 0);
    const a = THREE.MathUtils.lerp(asciiFor(this.modeFrom), asciiFor(this.mode), k);
    const intro = smooth(0.12, 0.5, this.time);
    this.ascii.canvas.style.opacity = String(a * intro);
    this.canvas.style.opacity = String((1 - a) * intro);
    this.host.style.setProperty('--signal-fade', String(1 - this.scroll * 0.55));
  }

  private draw(force: boolean, now = performance.now()) {
    if (this.lost) return;
    const asciiOn = this.mode === 'ascii' || (this.modeFrom === 'ascii' && this.modeT < 1);
    const glOn = this.mode !== 'ascii' || this.modeT < 1;
    if (asciiOn && (force || now - this.lastAsciiAt > 33)) {
      // ascii samples the solid render of the same geometry
      const prevSolid = this.sweep.uSolid.value;
      const prevWire = this.lineU.uWire.value;
      if (this.mode === 'ascii' || this.modeFrom === 'ascii') {
        this.sweep.uSolid.value = Math.max(prevSolid, 1 - smooth(0.12, 0.9, this.scroll)) >= 1 ? 1.01 : prevSolid;
        this.lineU.uWire.value = 0;
      }
      this.camera.aspect = this.ascii.gridAspect;
      this.camera.updateProjectionMatrix();
      this.arcMeshes.forEach((m) => (m.material = this.asciiMats));
      this.ascii.render(this.renderer, this.scene, this.camera);
      this.arcMeshes.forEach((m) => (m.material = this.solidMats));
      this.sweep.uSolid.value = prevSolid;
      this.lineU.uWire.value = prevWire;
      this.lastAsciiAt = now;
    }
    if (glOn || force) {
      this.camera.aspect = this.cssW / this.cssH;
      this.camera.updateProjectionMatrix();
      this.renderer.render(this.scene, this.camera);
    }
  }

  private resize = () => {
    const r = this.host.getBoundingClientRect();
    this.cssW = Math.max(1, r.width);
    this.cssH = Math.max(1, r.height);
    this.renderer.setSize(this.cssW, this.cssH, false);
    this.ascii.resize(this.cssW, this.cssH, window.devicePixelRatio || 1);
    // keep the sculpture fully in frame on narrow (portrait) hosts
    const aspect = this.cssW / this.cssH;
    this.camera.fov = aspect < 1 ? 30 / Math.max(0.62, aspect) : 30;
    this.kick();
  };

  // ---------------------------------------------------------------- input
  private ro?: ResizeObserver;
  private onPointerMove = (e: PointerEvent) => {
    const r = this.host.getBoundingClientRect();
    if (this.dragging) {
      const dx = e.movementX / r.width;
      const dy = e.movementY / r.height;
      this.user.targetYaw += dx * 3.2;
      this.user.targetPitch = THREE.MathUtils.clamp(this.user.targetPitch + dy * 2.4, -1.1, 1.1);
      this.user.vyaw = dx * 0.6;
      this.user.vpitch = dy * 0.4;
      this.kick();
      return;
    }
    if (e.pointerType === 'mouse') {
      this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      this.kick();
    }
  };
  private onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    this.dragging = true;
    this.host.setPointerCapture(e.pointerId);
    this.host.classList.add('is-dragging');
    this.kick();
  };
  private onPointerUp = (e: PointerEvent) => {
    if (!this.dragging) return;
    this.dragging = false;
    this.host.releasePointerCapture?.(e.pointerId);
    this.host.classList.remove('is-dragging');
    this.kick();
  };
  private onPointerLeave = () => {
    this.pointer.set(0, 0);
    this.kick();
  };
  private onKey = (e: KeyboardEvent) => {
    const step = Math.PI / 18;
    const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (map[e.key]) {
      e.preventDefault();
      this.rotateBy(...map[e.key]);
    } else if (e.key === ' ' || e.key === 'k') {
      e.preventDefault();
      this.toggle();
    } else if (e.key === 'r' || e.key === 'Home') {
      e.preventDefault();
      this.reset();
    }
  };
  private onVisibility = () => {
    if (!document.hidden) this.kick();
  };
  private onLost = (e: Event) => {
    e.preventDefault();
    this.lost = true;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.opts.onLost?.();
  };

  private bind() {
    this.ro = new ResizeObserver(this.resize);
    this.ro.observe(this.host);
    this.host.addEventListener('pointermove', this.onPointerMove);
    this.host.addEventListener('pointerdown', this.onPointerDown);
    this.host.addEventListener('pointerup', this.onPointerUp);
    this.host.addEventListener('pointercancel', this.onPointerUp);
    this.host.addEventListener('pointerleave', this.onPointerLeave);
    this.host.addEventListener('keydown', this.onKey);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.canvas.addEventListener('webglcontextlost', this.onLost);
  }
  private unbind() {
    this.ro?.disconnect();
    this.host.removeEventListener('pointermove', this.onPointerMove);
    this.host.removeEventListener('pointerdown', this.onPointerDown);
    this.host.removeEventListener('pointerup', this.onPointerUp);
    this.host.removeEventListener('pointercancel', this.onPointerUp);
    this.host.removeEventListener('pointerleave', this.onPointerLeave);
    this.host.removeEventListener('keydown', this.onKey);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
  }
}
