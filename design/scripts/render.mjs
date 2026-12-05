// Reproducible renders for the milestone: poster, ASCII fallback, storyboard
// frames, a 10 s film from the real-time renderer, and page screenshots.
// All images are captures of the actual pages — nothing is painted over.
// Usage: node scripts/render.mjs [poster|ascii|story|film|pages|all]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const R = join(root, 'renders');
const A = join(root, 'milestone/assets');
mkdirSync(R, { recursive: true });
mkdirSync(join(A, 'img'), { recursive: true });
mkdirSync(join(A, 'media'), { recursive: true });

const what = process.argv[2] || 'all';
const PORT = 4300 + Math.floor(Math.random() * 500);
const server = await serve(PORT);
const base = `http://localhost:${PORT}/`;
// SwiftShader (CPU) WebGL in this container; real GPUs render the same scene faster.
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function open(path, w, h, dsf = 1, opts = {}) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, ...opts });
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.goto(base + path);
  await page.evaluate(() => document.fonts.ready);
  if (opts.javaScriptEnabled !== false && path.includes('t=')) {
    await page.waitForFunction(() => window.__signalReady === true, null, { timeout: 60000 }).catch(() => console.log('not ready:', path));
  }
  await page.waitForTimeout(400);
  return page;
}
const webp = (png, out, q = 88) => execFileSync('convert', [png, '-quality', String(q), '-define', 'webp:method=6', out]);

if (what === 'poster' || what === 'all') {
  const p = await open('capture.html?t=2', 1600, 1400);
  await p.screenshot({ path: join(R, 'signal-poster.png') });
  webp(join(R, 'signal-poster.png'), join(A, 'img/signal-poster.webp'), 86);
  await p.close();
  console.log('poster ✓');
}

if (what === 'ascii' || what === 'all') {
  const p = await open('capture.html?t=2&mode=ascii', 1200, 900);
  const text = await p.evaluate(() => window.__signal.asciiText());
  writeFileSync(join(A, 'img/signal-ascii.txt'), text + '\n');
  await p.screenshot({ path: join(R, 'signal-ascii.png') });
  await p.close();
  console.log('ascii ✓ (' + text.split('\n').length + ' rows)');
}

if (what === 'story' || what === 'all') {
  const frames = [
    ['02-arrival', 't=0.42'],
    ['03-materialize', 't=0.62'],
    ['04-settle', 't=0.85'],
    ['05-composed', 't=1.2'],
    ['06-idle', 't=6'],
    ['07-wire', 't=6&mode=wire'],
    ['08-ascii', 't=6&mode=ascii'],
    ['09-scroll-30', 't=6&p=0.3'],
    ['10-scroll-70', 't=6&p=0.7'],
  ];
  mkdirSync(join(A, 'img/story'), { recursive: true });
  for (const [name, q] of frames) {
    const p = await open('capture.html?' + q, 800, 600);
    await p.screenshot({ path: join(R, `story-${name}.png`) });
    webp(join(R, `story-${name}.png`), join(A, `img/story/${name}.webp`), 82);
    await p.close();
  }
  console.log('storyboard ✓');
}

if (what === 'film' || what === 'all') {
  const dir = join(R, 'film-frames');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const p = await open('capture.html?t=0', 960, 540);
  const fps = 30;
  const total = 10 * fps;
  // 0–1.2 arrival from darkness · solid · 5.0 → ASCII · 7.0 → wire · 8.6 → solid · 9.2–10 fade back to
  // darkness so the last frame matches the first and the clip loops. Mode blends: 0.3 s (live spec 220–350 ms).
  const B = 0.3;
  const seg = (s) => {
    if (s < 5) return ['solid', 'solid', 1];
    if (s < 5 + B) return ['solid', 'ascii', (s - 5) / B];
    if (s < 7) return ['ascii', 'ascii', 1];
    if (s < 7 + B) return ['ascii', 'wire', (s - 7) / B];
    if (s < 8.6) return ['wire', 'wire', 1];
    if (s < 8.6 + B) return ['wire', 'solid', (s - 8.6) / B];
    return ['solid', 'solid', 1];
  };
  for (let i = 0; i < total; i++) {
    const s = i / fps;
    const [from, to, k] = seg(s);
    await p.evaluate(([t, f, tt, kk]) => window.__signal.renderBlend(t, f, tt, kk), [s, from, to, k]);
    await p.screenshot({ path: join(dir, `f${String(i).padStart(4, '0')}.png`) });
  }
  await p.close();
  const mp4 = join(A, 'media/signal-film.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(dir, 'f%04d.png'), '-vf', 'fade=t=out:st=9.2:d=0.8:c=0x0B0B0D', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'slow', '-movflags', '+faststart', '-an', mp4]);
  execFileSync('convert', [join(dir, 'f0060.png'), '-quality', '80', join(A, 'media/signal-film-poster.webp')]);
  console.log('film ✓');
}

if (what === 'pages' || what === 'all') {
  const shots = [
    ['home-desktop-1440', 'home.html?t=2', 1440, 900, 2, false],
    ['home-desktop-1440-full', 'home.html?t=2', 1440, 900, 1, true],
    ['home-mobile-390', 'home.html?t=2', 390, 844, 2, false],
    ['home-mobile-390-full', 'home.html?t=2', 390, 844, 2, true],
    ['home-desktop-ascii', 'home.html?t=2&mode=ascii', 1440, 900, 1, false],
    ['home-desktop-nogl', 'home.html?nogl=1', 1440, 900, 1, false],
    ['home-mobile-nogl', 'home.html?nogl=1', 390, 844, 2, false],
  ];
  for (const [name, path, w, h, dsf, full] of shots) {
    const p = await open(path, w, h, dsf);
    if (full) {
      await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); } window.scrollTo(0, 0); });
    }
    await p.waitForTimeout(2200); // hand notes finish drawing at ~1.8 s
    await p.screenshot({ path: join(R, `${name}.png`), fullPage: full });
    await p.close();
  }
  // JavaScript disabled: content must still be complete and readable
  const nojs = await open('home.html', 1440, 900, 1, { javaScriptEnabled: false });
  await nojs.screenshot({ path: join(R, 'home-desktop-nojs.png') });
  await nojs.close();
  // mobile drawer open
  const d = await open('home.html?t=2', 390, 844, 2);
  await d.click('[data-open-drawer]');
  await d.waitForTimeout(400);
  await d.screenshot({ path: join(R, 'home-mobile-drawer.png') });
  await d.close();
  // scrolled (glass nav) state
  const g = await open('home.html?t=2', 1440, 900, 1);
  await g.evaluate(() => window.scrollTo(0, 1180));
  await g.waitForTimeout(500);
  await g.screenshot({ path: join(R, 'home-desktop-scrolled-nav.png') });
  await g.close();
  console.log('pages ✓');
}

await browser.close();
server.close();
