/**
 * ASCII is a renderer, not random letters.
 *
 * The same scene is drawn into a small offscreen target (one texel per glyph
 * cell, using the real cell aspect ratio). Each texel's luminance picks a
 * glyph from a perceptually ordered ramp; alpha is the silhouette mask, so the
 * background stays empty; vermilion texels (the actual inlay/seams) are drawn
 * in vermilion. Nothing is random, so glyphs never flicker on a still frame.
 */
import * as THREE from 'three';

export const RAMP = ' .,:-~=+*#%@';
const TIERS = 4;

export interface AsciiOptions {
  fontFamily: string;
  bone: string;
  signal: string;
  cellAspect: number; // glyph width / line height
  /** Target cell width in CSS px (columns = width / cellPx, clamped). */
  cellPx?: number;
  minCols?: number;
  maxCols?: number;
  ramp?: string;
}

export class AsciiPass {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private target: THREE.WebGLRenderTarget;
  private buf = new Uint8Array(4);
  private atlas: HTMLCanvasElement | null = null;
  private cols = 0;
  private rows = 0;
  private cellW = 0;
  private cellH = 0;
  private dpr = 1;
  exposure = 1.6;
  gamma = 0.62;
  /** Paint vermilion cells in vermilion (the inlay); off = monochrome. */
  accents = true;
  lastText = '';
  private ramp: string;
  private lastSize: [number, number, number] = [0, 0, 1];

  constructor(private opts: AsciiOptions) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'signal-ascii';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.ctx = this.canvas.getContext('2d')!;
    this.target = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true });
    this.target.texture.colorSpace = THREE.SRGBColorSpace;
    this.ramp = opts.ramp ?? RAMP;
  }

  /** Live controls (Lab): change ramp / cell size, then the grid rebuilds. */
  configure(o: { ramp?: string; cellPx?: number }) {
    if (o.ramp && o.ramp.length >= 2) this.ramp = o.ramp;
    if (o.cellPx) this.opts.cellPx = o.cellPx;
    this.resize(...this.lastSize);
  }
  get size() {
    return { cols: this.cols, rows: this.rows };
  }

  /** Columns adapt to the viewport: desktop ~80–130, mobile ~45–65. */
  resize(cssW: number, cssH: number, dpr: number) {
    this.lastSize = [cssW, cssH, dpr];
    this.dpr = Math.min(dpr, 2);
    // ~7.2px cells: 390px → 54 cols, 860px → 119 cols, capped at 130
    const targetCols = Math.round(Math.min(this.opts.maxCols ?? 130, Math.max(this.opts.minCols ?? 45, cssW / (this.opts.cellPx ?? 7.2))));
    this.cols = targetCols;
    this.cellW = cssW / this.cols;
    this.cellH = this.cellW / this.opts.cellAspect;
    this.rows = Math.max(8, Math.floor(cssH / this.cellH));
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
    this.canvas.style.width = cssW + 'px';
    this.canvas.style.height = cssH + 'px';
    this.target.setSize(this.cols, this.rows);
    this.buf = new Uint8Array(this.cols * this.rows * 4);
    this.buildAtlas();
  }

  /** Aspect the camera must use so a texel maps onto one glyph cell. */
  get gridAspect() {
    return (this.cols * this.cellW) / (this.rows * this.cellH);
  }

  private buildAtlas() {
    const fontPx = this.cellH * 0.94 * this.dpr;
    const cw = Math.ceil(this.cellW * this.dpr);
    const ch = Math.ceil(this.cellH * this.dpr);
    const atlas = document.createElement('canvas');
    atlas.width = cw * this.ramp.length;
    atlas.height = ch * TIERS * 2;
    const a = atlas.getContext('2d')!;
    a.font = `400 ${fontPx}px ${this.opts.fontFamily}`;
    a.textBaseline = 'middle';
    a.textAlign = 'center';
    for (let color = 0; color < 2; color++) {
      for (let tier = 0; tier < TIERS; tier++) {
        a.globalAlpha = 0.38 + (0.62 * (tier + 1)) / TIERS;
        a.fillStyle = color === 0 ? this.opts.bone : this.opts.signal;
        for (let i = 1; i < this.ramp.length; i++) {
          a.fillText(this.ramp[i], i * cw + cw / 2, (color * TIERS + tier) * ch + ch / 2);
        }
      }
    }
    this.atlas = atlas;
  }

  render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, override: THREE.Material | null = null) {
    if (!this.atlas || this.cols === 0) return;
    const prevOverride = scene.overrideMaterial;
    scene.overrideMaterial = override;
    const prevTarget = renderer.getRenderTarget();
    const prevClear = renderer.getClearAlpha();
    const prevBg = scene.background;
    scene.background = null;
    renderer.setClearAlpha(0);
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(this.target, 0, 0, this.cols, this.rows, this.buf);
    renderer.setRenderTarget(prevTarget);
    renderer.setClearAlpha(prevClear);
    scene.background = prevBg;
    scene.overrideMaterial = prevOverride;

    const { ctx, cols, rows, buf } = this;
    const cw = Math.ceil(this.cellW * this.dpr);
    const ch = Math.ceil(this.cellH * this.dpr);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const lines: string[] = [];
    const top = 0;
    for (let row = 0; row < rows; row++) {
      let line = '';
      const srcRow = rows - 1 - row; // GL origin is bottom-left
      for (let col = 0; col < cols; col++) {
        const i = (srcRow * cols + col) * 4;
        const alpha = buf[i + 3] / 255;
        if (alpha < 0.08) {
          line += ' ';
          continue;
        }
        const r = buf[i] / 255;
        const g = buf[i + 1] / 255;
        const b = buf[i + 2] / 255;
        // perceptual luminance from sRGB → linear → curve
        const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
        const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        let v = 1 - Math.exp(-this.exposure * 2.2 * L);
        v = Math.pow(v, this.gamma) * alpha;
        const accent = this.accents && r > 0.42 && g < r * 0.66 && b < r * 0.6 && r - g > 0.18;
        // depth mask: any covered cell keeps at least the faintest glyph
        let gi = 1 + Math.floor(v * (this.ramp.length - 1));
        gi = Math.min(this.ramp.length - 1, Math.max(1, gi));
        const tier = Math.min(TIERS - 1, Math.floor(v * TIERS));
        line += this.ramp[gi];
        const sx = gi * cw;
        const sy = ((accent ? 1 : 0) * TIERS + (accent ? TIERS - 1 : tier)) * ch;
        ctx.drawImage(this.atlas!, sx, sy, cw, ch, Math.round(col * this.cellW * this.dpr), Math.round(top + row * this.cellH * this.dpr), cw, ch);
      }
      lines.push(line.replace(/\s+$/, ''));
    }
    this.lastText = lines.join('\n');
  }

  dispose() {
    this.target.dispose();
  }
}
