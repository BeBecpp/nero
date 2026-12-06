/**
 * Throttled performance run. Chromium + CDP throttling, cache disabled, one cold load per
 * route and profile. Reports FCP, LCP, CLS, TBT (sum of long-task time over 50 ms after
 * FCP), transferred bytes and JS bytes.
 *
 * Profiles
 *   mobile-slow4g  390×844 @2x, touch, 4× CPU slowdown, 150 ms RTT, 1.6 Mbps down / 750 kbps up
 *   desktop-cable  1440×900, no CPU slowdown, 28 ms RTT, 5 Mbps down / 1 Mbps up
 *
 * Usage: npm run build && npx next start -p 3100 &  then  BASE=http://localhost:3100 node tests/perf.mjs
 * Caveat: headless Chromium in a container renders WebGL with SwiftShader (CPU), so
 * WebGL-heavy pages are pessimistic here; network numbers exclude CDN/TLS effects.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = createRequire('/opt/node-tools/')('playwright'); }

const BASE = process.env.BASE || 'http://localhost:3100';
const ROUTES = (process.env.ROUTES || '/,/work,/work/parallax-x,/story,/proof,/experience,/security,/lab,/lab/black-hole,/contact').split(',');
const PROFILES = {
  'mobile-slow4g': { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, cpu: 4, net: { latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 } },
  'desktop-cable': { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false, cpu: 1, net: { latency: 28, downloadThroughput: (5 * 1024 * 1024) / 8, uploadThroughput: (1024 * 1024) / 8 } },
};

const OBSERVE = () => {
  window.__perf = { lcp: 0, lcpEl: '', cls: 0, long: [], fcp: 0 };
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      window.__perf.lcp = e.startTime;
      window.__perf.lcpEl = e.element ? e.element.tagName.toLowerCase() + (e.element.className ? '.' + String(e.element.className).split(' ')[0] : '') : '';
    }
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.long.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__perf.fcp = e.startTime; }).observe({ type: 'paint', buffered: true });
};

const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const rows = [];
for (const [name, prof] of Object.entries(PROFILES)) {
  for (const route of ROUTES) {
    const ctx = await browser.newContext({ viewport: prof.viewport, deviceScaleFactor: prof.deviceScaleFactor, isMobile: prof.isMobile, hasTouch: prof.hasTouch });
    const page = await ctx.newPage();
    await page.addInitScript(OBSERVE);
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, ...prof.net });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu });
    let bytes = 0;
    let js = 0;
    cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
    const types = new Map();
    cdp.on('Network.responseReceived', (e) => types.set(e.requestId, e.type));
    cdp.on('Network.loadingFinished', (e) => { if (types.get(e.requestId) === 'Script') js += e.encodedDataLength; });
    const t0 = Date.now();
    await page.goto(BASE + route, { waitUntil: 'load', timeout: 120000 });
    const loadMs = Date.now() - t0;
    await page.waitForTimeout(4000); // let lazy chunks / idle boots happen
    // a small scroll ends LCP observation the way a real visit would
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(500);
    const p = await page.evaluate(() => window.__perf);
    const tbt = p.long.filter(([s]) => s >= p.fcp).reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
    const row = { profile: name, route, fcp: Math.round(p.fcp), lcp: Math.round(p.lcp), lcpEl: p.lcpEl, cls: +p.cls.toFixed(3), tbt: Math.round(tbt), loadMs, kb: Math.round(bytes / 1024), jsKb: Math.round(js / 1024) };
    rows.push(row);
    console.log(`${name.padEnd(14)} ${route.padEnd(18)} FCP ${String(row.fcp).padStart(5)}  LCP ${String(row.lcp).padStart(5)} (${row.lcpEl})  CLS ${row.cls}  TBT ${String(row.tbt).padStart(5)}  load ${row.loadMs}ms  ${row.kb} KB (JS ${row.jsKb})`);
    await ctx.close();
  }
}
await browser.close();
fs.mkdirSync('tests/report', { recursive: true });
fs.writeFileSync(path.join('tests/report', 'perf.json'), JSON.stringify({ base: BASE, when: new Date().toISOString(), profiles: PROFILES, rows }, null, 2));
console.log('\nReport: tests/report/perf.json');
