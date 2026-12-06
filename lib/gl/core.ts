/**
 * Shared real-time infrastructure for every WebGL piece on the site:
 * THE SIGNAL, the Story stage and the Lab experiments. One renderer setup,
 * one studio environment, one loop policy (pause offscreen / hidden tab,
 * honour reduced motion, recover from context loss by falling back).
 *
 * Only ever loaded with dynamic import(), after first paint.
 */
import * as THREE from 'three';

export const COLORS = {
  deep: 0x0b0b0d, // = page canvas, objects float with no visible box
  bone: 0xece7de,
  charcoal: 0x19191c,
  alu: 0xc4c6cb,
  signal: 0xff6949,
  optics: 0xa8b8ff,
};

export const ease = {
  outExpo: (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  outCubic: (x: number) => 1 - Math.pow(1 - x, 3),
  inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
};
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function webglOK() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/** The mono family as next/font registered it (its real name is hashed). */
export function monoFamily() {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--f-mono').trim();
  return `${v || '"IBM Plex Mono"'}, ui-monospace, monospace`;
}

export function prefersReducedMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).get('rm') === '1';
}

/** Low tier: small touch screens, very few cores, or ?q=low. */
export function lowTier() {
  const q = new URLSearchParams(location.search).get('q');
  if (q === 'low') return true;
  if (q === 'high') return false;
  const coarse = matchMedia('(pointer: coarse)').matches;
  return (coarse && innerWidth < 768) || (navigator.hardwareConcurrency || 8) <= 2;
}

export function createRenderer(canvas: HTMLCanvasElement, { dprCap = 2, antialias = true, alpha = false } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias, alpha, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.0;
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
  return r;
}

/**
 * Studio built from emissive cards: one large softbox key, a dim fill, a thin
 * rim strip behind and a faint warm floor bounce. Prefiltered with PMREM.
 * No HDRI download.
 */
export function buildSoftboxEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.BoxGeometry(14, 14, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x0e0e10), side: THREE.BackSide })));
  const card = (w: number, h: number, intensity: number, pos: [number, number, number], tint = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(intensity), side: THREE.DoubleSide }));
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

export type SweepUniforms = { uSolid: { value: number }; uEdge: { value: THREE.Color } };

/** Adds an `s` sweep to a standard material: fragments past uSolid are cut, with a vermilion edge. */
export function withSweep<T extends THREE.Material>(mat: T, uniforms: SweepUniforms) {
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

export function lineMaterial(color: number, opacity: number, uniforms: { uSolid: { value: number }; uWire: { value: number } }, invert: boolean) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uSolid: uniforms.uSolid, uWire: uniforms.uWire },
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

/**
 * The loop policy every piece shares. `tick(dt, t)` returns true while it
 * still needs frames; when it returns false and nothing is playing, the loop
 * sleeps until `kick()`. Pauses when the host is offscreen or the tab is hidden.
 */
export class FrameLoop {
  private raf = 0;
  private last = 0;
  private visible = true;
  private io: IntersectionObserver;
  playing = true;
  dead = false;

  constructor(private host: Element, private tick: (dt: number) => boolean) {
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.kick();
    }, { rootMargin: '80px' });
    this.io.observe(host);
    document.addEventListener('visibilitychange', this.onVis);
  }
  private onVis = () => {
    if (!document.hidden) this.kick();
  };
  kick = () => {
    if (this.raf || this.dead) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  };
  private frame = (now: number) => {
    this.raf = 0;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const more = this.tick(dt);
    if (this.visible && !document.hidden && (more || this.playing)) this.raf = requestAnimationFrame(this.frame);
  };
  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.io.disconnect();
    document.removeEventListener('visibilitychange', this.onVis);
  }
}
