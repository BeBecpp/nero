#!/usr/bin/env node
/**
 * NERO QA suite — Playwright (Chromium) + axe-core.
 * Usage: npm run build && npx next start -p 3100 &  then  BASE=http://localhost:3100 node tests/qa.mjs
 * Writes tests/report/qa.json and screenshots to tests/report/shots (git-ignored).
 *
 * Only Chromium is available in this environment; Firefox/WebKit runs are not part of this script.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = createRequire('/opt/node-tools/')('playwright'); }
const { chromium } = pw;
const AxeBuilder = require('@axe-core/playwright').default;

const BASE = process.env.BASE || 'http://localhost:3100';
const OUT = path.resolve('tests/report');
const SHOTS = path.join(OUT, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

const ROUTES = (process.env.ROUTES || '/,/work,/work/parallax-x,/work/zevqora,/work/glyphproof-mn,/work/dolly,/work/subtalk,/work/aicad,/story,/proof,/experience,/security,/lab,/lab/ascii,/lab/attractors,/lab/black-hole,/lab/inference,/lab/geometry,/contact').split(',');
const WIDTHS = [360, 390, 768, 1024, 1440, 1920];
const results = { base: BASE, when: new Date().toISOString(), pass: 0, fail: 0, checks: [], axe: [], perf: [] };

function check(name, ok, detail = '') {
  results.checks.push({ name, ok: !!ok, detail });
  ok ? results.pass++ : results.fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`);
}

const browser = await chromium.launch();
const ctx = (opts = {}) => browser.newContext({ deviceScaleFactor: 1, ...opts });

async function overflow(page) {
  return page.evaluate(() => {
    const W = document.documentElement.clientWidth;
    const bad = [...document.querySelectorAll('body *')].filter((e) => {
      const r = e.getBoundingClientRect();
      if (r.width === 0 || r.right <= W + 1) return false;
      // elements inside a scroll container or clipped by overflow:hidden ancestors don't count
      for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (/(hidden|auto|scroll|clip)/.test(s.overflowX)) return false;
      }
      return true;
    });
    return { sw: document.documentElement.scrollWidth, W, els: bad.slice(0, 4).map((e) => `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ')[0]}`) };
  });
}

// ------------------------------------------------------------ routes × widths
for (const route of ROUTES) {
  for (const width of WIDTHS) {
    const c = await ctx({ viewport: { width, height: width < 600 ? 844 : 900 } });
    const page = await c.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
    const bad = [];
    page.on('response', (r) => r.status() >= 400 && !r.url().includes('/api/') && bad.push(`${r.status()} ${r.url().replace(BASE, '')}`));
    const res = await page.goto(BASE + route, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    const o = await overflow(page);
    const h1 = await page.locator('h1').count();
    check(`${route} @${width}: 200`, res?.status() === 200, String(res?.status()));
    check(`${route} @${width}: no horizontal overflow`, o.sw <= o.W + 1, o.sw > o.W + 1 ? `${o.sw} > ${o.W} ${o.els.join(' ')}` : '');
    if (width === 1440 || width === 390) {
      check(`${route} @${width}: exactly one h1`, h1 === 1, String(h1));
      check(`${route} @${width}: no JS errors`, errors.length === 0, errors.slice(0, 2).join(' | '));
      check(`${route} @${width}: no failed requests`, bad.length === 0, bad.slice(0, 3).join(' | '));
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += 700) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(60); }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(1400);
      await page.screenshot({ path: path.join(SHOTS, `${route.replace(/\//g, '_') || '_'}-${width}.png`), fullPage: true });
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      const serious = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      results.axe.push({ route, width, violations: axe.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes[0]?.target?.join(' ') })) });
      check(`${route} @${width}: axe serious/critical = 0`, serious.length === 0, serious.map((v) => `${v.id}×${v.nodes.length}`).join(', '));
    }
    await c.close();
  }
}

// ------------------------------------------------------------ functional
{
  const c = await ctx({ viewport: { width: 390, height: 844 } });
  const page = await c.newPage();
  await page.goto(BASE + '/', { waitUntil: 'load' });
  const menu = page.locator('.nav__menu');
  await menu.click();
  check('drawer opens', await page.locator('dialog.drawer[open]').count() === 1);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  check('drawer closes on Escape', await page.locator('dialog.drawer[open]').count() === 0);
  check('focus returns to menu button', await page.evaluate(() => document.activeElement?.classList.contains('nav__menu')));
  await c.close();
}
{
  const c = await ctx({ viewport: { width: 1440, height: 900 } });
  const page = await c.newPage();
  await page.goto(BASE + '/', { waitUntil: 'load' });
  await page.keyboard.press('Tab');
  check('skip link is first focus', await page.evaluate(() => document.activeElement?.classList.contains('skip')));
  await page.locator('body').click({ position: { x: 5, y: 400 } });
  await page.keyboard.press('`');
  check('terminal opens with backquote', await page.locator('dialog.term[open]').count() === 1);
  await page.locator('#term-in').fill('help');
  await page.keyboard.press('Enter');
  check('terminal: help prints commands', /ls|cd|whoami/.test(await page.locator('.term__out').innerText()));
  await page.locator('#term-in').fill('cd work');
  await page.keyboard.press('Enter');
  await page.waitForURL('**/work', { timeout: 5000 }).catch(() => {});
  check('terminal: cd work navigates', page.url().endsWith('/work'));
  await c.close();
}
{
  const c = await ctx({ viewport: { width: 1440, height: 900 } });
  const page = await c.newPage();
  await page.goto(BASE + '/work', { waitUntil: 'load' });
  const before = await page.locator('.arch__list li').count();
  await page.getByRole('button', { name: 'Security', exact: true }).click();
  const after = await page.locator('.arch__list li').count();
  check('archive filter narrows list', after > 0 && after < before, `${before} → ${after}`);
  await c.close();
}
{
  const c = await ctx({ viewport: { width: 1440, height: 900 } });
  const page = await c.newPage();
  await page.goto(BASE + '/proof', { waitUntil: 'load' });
  const total = await page.locator('.vrec').count();
  await page.locator('.vault__select select').first().selectOption('research');
  const research = await page.locator('.vrec').count();
  check('vault type filter', research > 0 && research < total, `${total} → ${research}`);
  await page.getByRole('button', { name: 'Clear filters' }).first().click();
  const first = page.locator('.vrec__btn').first();
  await first.focus();
  await page.keyboard.press('Enter');
  check('vault viewer opens from keyboard', await page.locator('dialog.viewer[open]').count() === 1);
  const t1 = await page.locator('#viewer-title').innerText();
  await page.keyboard.press('ArrowRight');
  const t2 = await page.locator('#viewer-title').innerText();
  check('vault viewer: ArrowRight goes to next record', t1 !== t2);
  check('vault viewer: URL hash follows record', /#[a-z0-9-]+$/.test(page.url()));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  check('vault viewer closes on Escape', await page.locator('dialog.viewer[open]').count() === 0);
  check('vault viewer returns focus', await page.evaluate(() => document.activeElement?.classList.contains('vrec__btn')));
  await page.goto('about:blank');
  await page.goto(BASE + '/proof#glyphproof-paper', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  check('vault deep link opens record', (await page.locator('#viewer-title').innerText().catch(() => '')).includes('GlyphProof'));
  check('vault: PDF embedded', await page.locator('dialog.viewer object[type="application/pdf"]').count() === 1);
  check('vault: unpublished records counted, not shown', /waiting for official evidence/.test(await page.locator('.vault__pending').innerText()));
  await c.close();
}
{
  const c = await ctx({ viewport: { width: 1440, height: 900 } });
  const page = await c.newPage();
  await page.goto(BASE + '/contact', { waitUntil: 'load' });
  await page.getByRole('button', { name: 'Send it' }).click();
  check('contact: client validation shows errors', await page.locator('.cform__err').count() === 3);
  check('contact: focus moves to first invalid field', await page.evaluate(() => document.activeElement?.id === 'c-name'));
  check('contact: honeypot present and hidden from AT', await page.locator('.cform__hp[aria-hidden="true"] input[name="company"]').count() === 1);
  let posted = null;
  await page.route('**/api/contact', async (route) => { posted = route.request().postDataJSON(); await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
  await page.fill('#c-name', 'Test Person');
  await page.fill('#c-email', 'test@example.com');
  await page.fill('#c-message', 'This is a test message that is long enough.');
  await page.getByRole('button', { name: 'Send it' }).click();
  await page.waitForTimeout(300);
  check('contact: posts JSON with honeypot field', posted && posted.company === '' && posted.name === 'Test Person');
  check('contact: success state', await page.locator('.cform__sent').count() === 1);
  await page.unroute('**/api/contact');
  await page.reload();
  await page.route('**/api/contact', (route) => route.fulfill({ status: 429, contentType: 'application/json', body: '{"error":"slow"}' }));
  await page.fill('#c-name', 'Test Person');
  await page.fill('#c-email', 'test@example.com');
  await page.fill('#c-message', 'This is a test message that is long enough.');
  await page.getByRole('button', { name: 'Send it' }).click();
  await page.waitForTimeout(300);
  check('contact: 429 shows rate-limit message', /slow down/.test(await page.locator('.cform__status').innerText()));
  await c.close();
}
// ------------------------------------------------------------ identity + social
{
  const EMAIL = 'bayarbayasgalanbb@gmail.com';
  const PRIMARY = ['https://github.com/BeBecpp', 'https://www.linkedin.com/in/bayarbayasgalan-enkhtulga/', 'https://www.instagram.com/nero_the_dev/', 'https://x.com/nero_4040'];
  const FB = 'https://www.facebook.com/BeBetheDev/';
  const c = await ctx({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await c.newPage();
  await page.goto(BASE + '/contact', { waitUntil: 'load' });
  const tiles = await page.locator('.elsewhere__grid .stile').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  check('social: four primary channels, in order', JSON.stringify(tiles) === JSON.stringify(PRIMARY), tiles.join(' '));
  check('social: Facebook present as secondary', (await page.locator(`.elsewhere__sec[href="${FB}"]`).count()) === 1);
  check('social: external links open safely', await page.locator('.elsewhere a[target="_blank"]').evaluateAll((as) => as.every((a) => /noopener/.test(a.rel))));
  check('social: LinkedIn shows its URL handle', (await page.locator('.stile').nth(1).innerText()).includes('/bayarbayasgalan-enkhtulga'));
  check('social: ZEVQORA channels listed', (await page.locator('.zrow .zchip').count()) === 6);
  check('contact: email shown with mailto', (await page.locator(`.mailcard a[href="mailto:${EMAIL}"]`).count()) === 1 && (await page.locator('.mailcard__addr').innerText()) === EMAIL);
  await page.getByRole('button', { name: 'Copy email' }).click();
  await page.waitForTimeout(300);
  check('contact: copy puts the address on the clipboard', (await page.evaluate(() => navigator.clipboard.readText())) === EMAIL);
  check('contact: copy announces itself and wakes BUG', (await page.locator('.mailcard[data-state="copied"]').count()) === 1 && /copied/i.test(await page.locator('.mailcard [role="status"]').innerText()));
  check('contact: opportunities listed', /internships/i.test(await page.locator('.contact__open').innerText()) && /research/i.test(await page.locator('.contact__open').innerText()) && /startups/i.test(await page.locator('.contact__open').innerText()));
  const text = await page.locator('body').innerText();
  check('contact: no phone number published', !/\+?976[\s-]?\d{4}|\b\d{4}[\s-]\d{4}\b/.test(text));
  check('footer: every channel + email', (await page.locator('.foot__social a').count()) === 5 && (await page.locator(`.foot a[href="mailto:${EMAIL}"]`).count()) === 1);
  // structured data
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent());
  const person = ld['@graph'].find((n) => n['@type'] === 'Person');
  const org = ld['@graph'].find((n) => n['@type'] === 'Organization');
  check('jsonld: Person with name, aliases and role', person?.name === 'Bayarbayasgalan Enkhtulga' && person.alternateName.includes('Nero_404') && person.jobTitle === 'Co-founder & CEO');
  check('jsonld: Person sameAs lists all five profiles', [...PRIMARY, FB].every((u) => person.sameAs.includes(u)));
  check('jsonld: country only — no street, phone or birth date', !person.telephone && !person.birthDate && Object.keys(person.address).sort().join() === '@type,addressCountry');
  check('jsonld: ZEVQORA organization linked', org?.name === 'ZEVQORA' && person.worksFor['@id'] === org['@id'] && org.sameAs.includes('https://www.youtube.com/@ZEVQORA'));
  check('contact: own share card', /og-contact\.jpg$/.test(await page.locator('meta[property="og:image"]').getAttribute('content')));
  // reduced motion: BUG still appears on copy, without the hop
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await page.getByRole('button', { name: 'Copy email' }).click();
  await page.waitForTimeout(100);
  check('contact: reduced motion copy has no animation', await page.locator('.mailcard__bug').evaluate((e) => getComputedStyle(e).animationName === 'none' && getComputedStyle(e).opacity === '1'));
  await c.close();
}
{
  const c = await ctx({ viewport: { width: 390, height: 844 } });
  const page = await c.newPage();
  await page.goto(BASE + '/', { waitUntil: 'load' });
  await page.getByRole('button', { name: 'Menu' }).click();
  check('nav drawer: four social links', (await page.locator('dialog.drawer[open] .drawer__social a').count()) === 4);
  await page.keyboard.press('Escape');
  check('home: find me on the internet section', (await page.locator('.helse .stile').count()) === 4);
  await c.close();
}
{
  const c = await ctx({ viewport: { width: 1440, height: 900 } });
  const page = await c.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  // the key listener attaches on hydration; retry until the terminal is open
  for (let i = 0; i < 20 && !(await page.locator('dialog.term[open]').count()); i++) {
    await page.keyboard.press('`');
    await page.waitForTimeout(150);
  }
  await page.locator('#term-in').fill('social');
  await page.keyboard.press('Enter');
  const out = await page.locator('.term__out').innerText();
  check('terminal: `social` lists channels', /nero_4040/.test(out) && /bayarbayasgalanbb@gmail\.com/.test(out));
  await page.locator('#term-in').fill('whoami');
  await page.keyboard.press('Enter');
  check('terminal: whoami names aliases and role', /Nero_404/.test(await page.locator('.term__out').innerText()) && /co-founder & ceo/i.test(await page.locator('.term__out').innerText()));
  await c.close();
}
{
  const c = await ctx({ viewport: { width: 1440, height: 900 } });
  const page = await c.newPage();
  const r = await page.goto(BASE + '/definitely-not-here', { waitUntil: 'load' });
  check('404 status', r?.status() === 404);
  check('404 page has BUG + links', (await page.locator('.nf__links a').count()) >= 5);
  for (const [from, to] of [['/projects', '/work'], ['/vault', '/proof'], ['/credentials', '/proof'], ['/dolly', '/work/dolly'], ['/links', '/contact']]) {
    await page.goto(BASE + from, { waitUntil: 'load' });
    check(`redirect ${from} → ${to}`, new URL(page.url()).pathname === to);
  }
  const img = await page.request.get(BASE + '/projects/parallax-x-wordmark.svg', { maxRedirects: 0 });
  check('static /projects/* assets are not redirected', img.status() === 200);
  await c.close();
}
{
  // no WebGL / reduced motion
  const c = await ctx({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await c.newPage();
  await page.goto(BASE + '/?nogl=1', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  check('nogl: poster stays, no canvas', (await page.locator('.signal__poster').count()) === 1 && (await page.locator('canvas.signal-canvas').count()) === 0);
  check('reduced motion: reveals visible', await page.evaluate(() => [...document.querySelectorAll('.reveal')].every((e) => getComputedStyle(e).opacity === '1')));
  await c.close();
  const c2 = await ctx({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const p2 = await c2.newPage();
  await p2.goto(BASE + '/work/parallax-x', { waitUntil: 'load' });
  check('no-JS: case study content visible', await p2.evaluate(() => [...document.querySelectorAll('.reveal')].every((e) => getComputedStyle(e).opacity === '1')));
  await c2.close();
}

{
  // Lab keyboard + offscreen pausing of every WebGL surface
  const c = await ctx({ viewport: { width: 1440, height: 900 } });
  const page = await c.newPage();
  await page.goto(BASE + '/lab/geometry', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  await page.locator('[aria-label^="Geometry playground"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  check('lab geometry: Enter adds a point (announced)', /Point added/.test((await page.locator('.sr-only[aria-live]').allInnerTexts()).join(' ')));
  // source links are pinned to a commit, not to main
  await page.goto(BASE + '/lab/ascii', { waitUntil: 'load' });
  const srcs = await page.$$eval('a[href*="github.com/BeBecpp/nero/"]', (as) => as.map((a) => a.getAttribute('href')));
  check('lab source links pinned to a commit', srcs.length > 0 && srcs.every((h) => /\/(blob|tree)\/[0-9a-f]{40}\//.test(h)), srcs[0]);
  // evidence marks: no "In source" chips; owner marks explained by a key on the page
  await page.goto(BASE + '/experience', { waitUntil: 'load' });
  check('experience: owner marks have a key', (await page.locator('.vmark').count()) > 0 && (await page.locator('.vkey').count()) === 1);
  check('experience: no verified chips', (await page.getByText('In source', { exact: true }).count()) === 0);
  await page.goto(BASE + '/work/subtalk', { waitUntil: 'load' });
  check('subtalk: no public repo link, type-plate cover', (await page.locator('a[href*="github.com/BeBecpp/subtalk" i]').count()) === 0 && (await page.locator('.cs__hero--type .tplate').count()) === 1);
  check('subtalk: no private event names', !/galkhuu|akane|wedding/i.test(await page.content()));
  await c.close();
  for (const route of ['/', '/story', '/lab/ascii', '/lab/attractors', '/lab/black-hole']) {
    const c2 = await ctx({ viewport: { width: 1440, height: 900 } });
    const p = await c2.newPage();
    await p.addInitScript(() => { window.__raf = 0; const o = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (cb) => { window.__raf++; return o(cb); }; });
    await p.goto(BASE + route, { waitUntil: 'load' });
    await p.waitForTimeout(3500);
    const rate = async () => { const a = await p.evaluate(() => window.__raf); await p.waitForTimeout(1000); return (await p.evaluate(() => window.__raf)) - a; };
    const on = await rate();
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await p.waitForTimeout(1200);
    const off = await rate();
    check(`${route}: rendering pauses offscreen`, on > 0 && off === 0, `rAF/s visible ${on}, offscreen ${off}`);
    await c2.close();
  }
}

// ------------------------------------------------------------ performance (lab numbers, SwiftShader, no throttling)
for (const [route, width] of [['/', 1440], ['/', 390], ['/work', 1440], ['/proof', 390], ['/story', 1440], ['/lab', 1440]]) {
  const c = await ctx({ viewport: { width, height: width < 600 ? 844 : 900 } });
  const page = await c.newPage();
  await page.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  const res = await page.goto(BASE + route, { waitUntil: 'load' });
  if (res?.status() !== 200) { await c.close(); continue; }
  await page.waitForTimeout(3000);
  const m = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const js = performance.getEntriesByType('resource').filter((r) => r.initiatorType === 'script').reduce((a, r) => a + (r.transferSize || 0), 0);
    return { lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(4), ttfb: Math.round(nav.responseStart), jsKB: Math.round(js / 1024) };
  });
  results.perf.push({ route, width, ...m });
  check(`perf ${route} @${width}: CLS < 0.1`, m.cls < 0.1, `cls ${m.cls}, lcp ${m.lcp}ms, js ${m.jsKB}KB`);
  await c.close();
}

// ------------------------------------------------------------ SEO: canonical, share tags, robots, sitemap
{
  const meta = (html, re) => (html.match(re) || [])[1];
  for (const route of ['/', '/work/subtalk', '/lab/black-hole', '/story']) {
    const html = await (await fetch(BASE + route)).text();
    const canon = meta(html, /<link rel="canonical" href="([^"]+)"/);
    const ogUrl = meta(html, /<meta property="og:url" content="([^"]+)"/);
    const ogImg = meta(html, /<meta property="og:image" content="([^"]+)"/);
    const want = route === '/' ? '' : route;
    check(`seo ${route}: canonical + og:url point at this page`, canon && canon.endsWith(want || '.app') && ogUrl === canon, `${canon} / ${ogUrl}`);
    check(`seo ${route}: og:image set`, !!ogImg, ogImg);
  }
  const robots = await (await fetch(BASE + '/robots.txt')).text();
  check('seo robots.txt allows crawl and names sitemap', /Allow: \//.test(robots) && /Sitemap: .*\/sitemap\.xml/.test(robots));
  const sm = await (await fetch(BASE + '/sitemap.xml')).text();
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const missing = ROUTES.filter((r) => !locs.includes(r));
  check('seo sitemap lists every tested route', missing.length === 0, missing.length ? `missing ${missing.join(' ')}` : `${locs.length} urls`);
  const og = await fetch(BASE + '/og.jpg');
  check('seo share card served', og.ok && og.headers.get('content-type')?.includes('image/jpeg'));
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'qa.json'), JSON.stringify(results, null, 2));
console.log(`\n${results.pass} passed, ${results.fail} failed. Report: tests/report/qa.json`);
process.exit(results.fail ? 1 : 0);
