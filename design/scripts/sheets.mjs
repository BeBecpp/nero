// Builds milestone/brand.html (identity system) and milestone/states.html
// (navigation + component states). Run after bug.mjs and render.mjs.
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { noteSVG, handArrow } from './hand.mjs';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const M = join(root, 'milestone');
const asset = (p) => readFileSync(join(M, p), 'utf8');

const head = (title, extra = '') => `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title><link rel="icon" href="assets/brand/nero-mark.svg" type="image/svg+xml" />
<link rel="stylesheet" href="assets/css/tokens.css" /><link rel="stylesheet" href="assets/css/signal.css" /><link rel="stylesheet" href="assets/css/home.css" /><link rel="stylesheet" href="assets/css/sheets.css" />${extra}
</head><body class="sheet">`;
const top = (label, no) => `<header class="sheet__top mono"><a href="index.html">← Milestone board</a><span>NERO / AFTER HOURS — ${label}</span><span>${no}</span></header>`;

const mark = asset('assets/brand/nero-mark.svg');
const wordmark = asset('assets/brand/nero-wordmark.svg');

// ------------------------------------------------------------------ brand
const swatches = [
  ['Canvas', '#0B0B0D', 'default background', '—'],
  ['Deep', '#08080A', 'cinematic stage, figure wells', '—'],
  ['Surface', '#141417', 'opaque reading panels', '—'],
  ['Surface 2', '#1B1B1F', 'hover, small controls', '—'],
  ['Bone', '#F1EEE7', 'text, primary button', '16.97 : 1'],
  ['Secondary', '#B9B6B1', 'body copy', '9.73 : 1'],
  ['Muted', '#8F8F94', 'mono labels (11–13px)', '6.11 : 1'],
  ['Signal', '#FF6949', 'one word, live marker, stickers', '6.90 : 1'],
  ['Optics', '#A8B8FF', 'research / optics only', '10.27 : 1'],
  ['Divider', '#2D2D32', 'hairlines (decorative)', '1.44 : 1'],
];

const brand = `${head('Identity system — NERO / AFTER HOURS')}
${top('Identity system', '001')}
<main class="wrap">
  <section class="sh-sec sh-hero">
    <div class="sh-hero__mark">${wordmark}</div>
    <div class="sh-hero__copy">
      <p class="mono" style="color:var(--signal)">Build. Break. Repeat.</p>
      <p class="sh-lede">A black-first identity for a builder who documents the work. Bone-white type, one vermilion signal, one sculpture, one small dog. Negative space does the rest.</p>
    </div>
  </section>

  <section class="sh-sec">
    <h2 class="sh-h"><span class="mono">01</span>Marks</h2>
    <div class="marks">
      <figure class="tile tile--lg"><div class="tile__art mk">${mark}</div><figcaption class="mono">Mark · app icon / favicon · min 16px</figcaption></figure>
      <figure class="tile tile--lg"><div class="tile__art wm">${wordmark}</div><figcaption class="mono">Wordmark NERO · technical, uppercase · min 72px wide</figcaption></figure>
      <figure class="tile"><div class="tile__art casual"><span class="brand"><b>nero<i>.</i></b></span></div><figcaption class="mono">Casual lockup · nav, sign-offs · live type</figcaption></figure>
      <figure class="tile"><div class="tile__art clear"><div class="clear__box">${mark}</div></div><figcaption class="mono">Clear space = slash width × 2 on every side</figcaption></figure>
      <figure class="tile"><div class="tile__art sizes"><img src="assets/brand/nero-mark.svg" width="64" height="64" alt="" /><img src="assets/brand/nero-mark.svg" width="32" height="32" alt="" /><img src="assets/brand/nero-mark.svg" width="16" height="16" alt="" /></div><figcaption class="mono">64 / 32 / 16 px — slash survives at 16</figcaption></figure>
      <figure class="tile"><div class="tile__art donts"><ul><li>No ® or ™</li><li>Slash is vermilion or bone — never another colour</li><li>No gradients, glows or outlines on the mark</li><li>Never redraw a project’s logo in NERO style</li></ul></div><figcaption class="mono">Don’ts</figcaption></figure>
    </div>
  </section>

  <section class="sh-sec">
    <h2 class="sh-h"><span class="mono">02</span>Palette <small class="mono">contrast measured against Canvas · WCAG AA = 4.5 : 1 text</small></h2>
    <div class="swatches">
      ${swatches.map(([n, h, use, c]) => `<div class="sw"><div class="sw__chip" style="background:${h}"></div><b>${n}</b><span class="mono">${h}</span><span class="sw__use">${use}</span><span class="mono sw__cr">${c}</span></div>`).join('')}
    </div>
    <div class="ratio" role="img" aria-label="Composition ratio: about 70 percent dark space, 20 percent bone content, 10 percent signal accent">
      <span style="flex:70;background:#141417">70 · dark space</span><span style="flex:20;background:#F1EEE7;color:#0b0b0d">20 · bone</span><span style="flex:10;background:#FF6949;color:#0b0b0d">10</span>
    </div>
    <p class="sh-note">Project colours (PARALLAX X orange, DUREM blue-violet, GlyphProof green figures) live <em>inside</em> their own media only. The page itself never adopts them.</p>
  </section>

  <section class="sh-sec">
    <h2 class="sh-h"><span class="mono">03</span>Type</h2>
    <div class="proof">
      <figure class="proof__a"><p class="mono">Display — Bricolage Grotesque 800 · opsz 96 · −5.5% tracking <b class="chosen">chosen</b></p><p class="proof__big" style="font-family:'Bricolage Grotesque'">Build. Break. <span style="color:var(--signal)">Repeat.</span></p></figure>
      <figure class="proof__b"><p class="mono">Rejected — Space Grotesk 700 · same size and tracking</p><p class="proof__big" style="font-family:'Space Grotesk';font-weight:700;letter-spacing:-0.045em">Build. Break. <span style="color:var(--signal)">Repeat.</span></p></figure>
    </div>
    <p class="sh-note">Why Bricolage: its optical-size axis tightens counters at 136px without going mechanical, the ink-trap-like joins feel drawn rather than engineered, and it is not the default “techy” grotesk every crypto and hacker site already uses. Space Grotesk reads as template at this size. Both are OFL; served locally.</p>
    <div class="scale">
      <div><span class="mono">H1 · 136 / 64 mobile · 0.84</span><p style="font-family:var(--font-display);font-weight:800;font-size:96px;line-height:.84;letter-spacing:-.055em;margin:0">Repeat.</p></div>
      <div><span class="mono">H2 · 76 / 40 · 0.96</span><p class="h2" style="font-size:56px">Make AI lighter.</p></div>
      <div><span class="mono">H3 · 48 / 32 · 1.0</span><p class="proj__title">GlyphProof-MN</p></div>
      <div><span class="mono">Body · Geist 17–19 · 1.6 · 55–75ch</span><p style="max-width:52ch;margin:0;color:var(--secondary)">I got into programming because I wanted to understand how things worked. At first, a program running at all felt like a small victory.</p></div>
      <div><span class="mono">Mono · IBM Plex Mono 11–13 · +8% · caps</span><p class="mono" style="margin:0;color:var(--text)">Fig. 001 — The Signal · Status: in development</p></div>
      <div><span class="mono">Hand · Hershey single-stroke paths (illustration, not a font)</span>${noteSVG({ text: 'in that order. mostly.', seed: 11, size: 0.8 })}</div>
    </div>
  </section>

  <section class="sh-sec">
    <h2 class="sh-h"><span class="mono">04</span>Grid, space, radius, glass</h2>
    <div class="gridspec">
      <div class="cols" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i><span class="mono">${i + 1}</span></i>`).join('')}</div>
      <p class="mono">Desktop 12 cols · 24 gutter · 48–72 margins · max 1440 &nbsp;/&nbsp; Tablet 8 cols &nbsp;/&nbsp; Mobile 4 cols · 18–22 margins · 44px targets</p>
    </div>
    <div class="tokens">
      <div class="space">${[4, 8, 12, 16, 24, 32, 48, 64, 96, 144].map((n) => `<span><i style="width:${n}px;height:${n}px"></i><b class="mono">${n}</b></span>`).join('')}</div>
      <div class="radii">${[2, 6, 12, 20].map((r) => `<span><i style="border-radius:${r}px"></i><b class="mono">${r}px</b></span>`).join('')}<span><i style="border-radius:999px;width:84px"></i><b class="mono">pill · controls only</b></span></div>
    </div>
    <div class="glass-demo">
      <img src="assets/img/signal-poster.webp" alt="" />
      <div class="glass-demo__ctl"><div class="seg" role="group" aria-label="Glass sample"><button type="button" aria-pressed="true">Solid</button><button type="button" aria-pressed="false">Wire</button><button type="button" aria-pressed="false">ASCII</button></div><button class="ctl" type="button">Pause</button></div>
    </div>
    <p class="mono glass-demo__cap">Glass: 7% white · 16% rim · 16px blur · opaque #1B1B1F fallback. Used for controls and the scrolled nav — never for reading panels.</p>
  </section>

  <section class="sh-sec">
    <h2 class="sh-h"><span class="mono">05</span>BUG — handmade companion</h2>
    <div class="bugs">
      ${[['idle', 'Idle / sitting'], ['typing', 'Typing'], ['found', 'Found it'], ['asleep', 'Asleep']].map(([k, l]) => `<figure class="bug-card"><div class="bug-card__paper"><img src="assets/brand/bug-${k}.svg" alt="" width="200" height="200" /></div><figcaption class="mono">${l}</figcaption></figure>`).join('')}
    </div>
    <div class="bugs bugs--dark">
      ${['sticker', 'sticker-typing', 'sticker-found', 'sticker-asleep'].map((k) => `<figure class="bug-card"><div class="bug-card__ink"><img src="assets/brand/bug-${k}.svg" alt="" width="200" height="200" /></div><figcaption class="mono">Die-cut sticker · dark-safe</figcaption></figure>`).join('')}
    </div>
    <p class="sh-note">Same head geometry in every pose (one source, <code>scripts/bug.mjs</code>), seeded ink wobble so lines stay organic but stable. Scruffy tufts break the clean outline; one floppy ear, one upright. BUG is an accent: hero peek (→ ASCII), drawer, footer sign-off, 404. Never the hero object, never a chatbot.</p>
  </section>

  <section class="sh-sec">
    <h2 class="sh-h"><span class="mono">06</span>The Signal — one object, three renderers</h2>
    <div class="modes">
      <figure><img src="assets/img/story/06-idle.webp" alt="THE SIGNAL rendered solid: bone ceramic, charcoal and brushed aluminium with a vermilion inlay." /><figcaption class="mono">Solid · studio softbox, ACES</figcaption></figure>
      <figure><img src="assets/img/story/07-wire.webp" alt="THE SIGNAL as construction lines, with vermilion section rings at the arc joints." /><figcaption class="mono">Wire · rails + section rings</figcaption></figure>
      <figure><img src="assets/img/story/08-ascii.webp" alt="THE SIGNAL resampled into ASCII glyphs." /><figcaption class="mono">ASCII · luminance → glyph ramp</figcaption></figure>
    </div>
  </section>
</main>
</body></html>`;
writeFileSync(join(M, 'brand.html'), brand);

// ------------------------------------------------------------------ states
const navBar = (cls, active = '', extra = '') => `<div class="st-nav ${cls}"><div class="nav ${cls.includes('glass') ? 'is-scrolled' : ''}" style="position:relative"><div class="wrap" style="padding:0 28px">
  <a class="brand" href="#">${asset('assets/brand/nero-mark.svg').replace('<svg', '<svg aria-hidden="true"')}<b>nero<i>.</i></b></a>
  <nav><ul class="nav__links">${['Work', 'Story', 'Proof', 'Lab'].map((l) => `<li><a href="#" class="${extra === l ? 'is-focus' : ''}" ${active === l ? 'aria-current="true"' : ''}>${l}</a></li>`).join('')}</ul></nav>
  <a class="nav__contact" href="#">Contact ↗</a></div></div></div>`;

const states = `${head('States — NERO / AFTER HOURS')}
${top('Navigation & component states', '002')}
<main class="wrap">
  <section class="sh-sec">
    <h2 class="sh-h"><span class="mono">01</span>Navigation</h2>
    <div class="st-grid">
      <figure><div class="st-stage">${navBar('')}</div><figcaption class="mono">Top of page · opaque black rail, no glass</figcaption></figure>
      <figure><div class="st-stage st-stage--img">${navBar('glass')}</div><figcaption class="mono">Scrolled · glass appears (blur 18 · 62% canvas) · hairline</figcaption></figure>
      <figure><div class="st-stage">${navBar('', 'Work')}</div><figcaption class="mono">Active section · bone label + vermilion dot</figcaption></figure>
      <figure><div class="st-stage">${navBar('', 'Work', 'Proof')}</div><figcaption class="mono">Keyboard focus · 2px bone ring, 3px offset</figcaption></figure>
    </div>
    <div class="st-phones">
      <figure><img src="assets/img/review/home-mobile-390.webp" alt="Mobile hero at 390px with the menu button closed." /><figcaption class="mono">Mobile · menu closed</figcaption></figure>
      <figure><img src="assets/img/review/home-mobile-drawer.webp" alt="Mobile drawer open: large Work, Story, Proof, Lab, Contact links with a BUG sticker." /><figcaption class="mono">Mobile · drawer (native dialog: focus contained, Esc closes, focus returns)</figcaption></figure>
      <figure><img src="assets/img/review/home-mobile-scroll-1.webp" alt="Mobile, one screen down: SIGNAL controls at 44px, status line, then the ZEVQORA chapter opening." /><figcaption class="mono">Mobile · one screen down · 44px controls</figcaption></figure>
      <figure><img src="assets/img/review/home-mobile-nogl.webp" alt="Mobile hero without WebGL: the same composition using the still poster." /><figcaption class="mono">Mobile · no WebGL · poster holds the layout</figcaption></figure>
    </div>
  </section>

  <section class="sh-sec">
    <h2 class="sh-h"><span class="mono">02</span>Actions</h2>
    <div class="st-row">
      ${[['Default', ''], ['Hover', 'is-hover'], ['Focus', 'is-focus'], ['Pressed', 'is-active']].map(([l, c]) => `<div class="st-cell"><a class="btn ${c}" href="#">Explore my work <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 3v9H3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></a><span class="mono">${l}</span></div>`).join('')}
      <div class="st-cell"><button class="btn is-loading" type="button" disabled><span class="spin" aria-hidden="true"></span>Sending…</button><span class="mono">Loading</span></div>
      <div class="st-cell"><button class="btn" type="button" disabled style="opacity:.38;cursor:not-allowed">Send message</button><span class="mono">Disabled</span></div>
    </div>
    <div class="st-row">
      ${[['Default', ''], ['Hover', 'is-hover'], ['Focus', 'is-focus']].map(([l, c]) => `<div class="st-cell"><a class="link ${c}" href="#">Enter the lab →</a><span class="mono">Link · ${l}</span></div>`).join('')}
      <div class="st-cell"><div class="seg"><button type="button" aria-pressed="true">Solid</button><button type="button" aria-pressed="false" class="is-hover">Wire</button><button type="button" aria-pressed="false" class="is-focus">ASCII</button></div><span class="mono">Mode toggle · pressed / hover / focus</span></div>
    </div>
  </section>

  <section class="sh-sec">
    <h2 class="sh-h"><span class="mono">03</span>Contact form (existing API, restyled)</h2>
    <div class="st-form">
      <label class="fld"><span class="mono">Name</span><input value="Ada" /></label>
      <label class="fld is-focus"><span class="mono">Email</span><input value="ada@example.org" /></label>
      <label class="fld is-error"><span class="mono">Message</span><textarea>Hi!</textarea><em class="mono">At least 20 characters — the server checks this too.</em></label>
      <div class="fld-msg is-ok mono">✓ Sent. I read everything — usually within a few days.</div>
      <div class="fld-msg is-bad mono">× Too many messages from this network in the last hour. Try later or email directly.</div>
    </div>
    <p class="sh-note">Keeps the current route’s Zod validation, hidden <code>company</code> honeypot and 4-per-hour hashed-IP limit; only the presentation changes. Errors name the fix, not the field type.</p>
  </section>

  <section class="sh-sec">
    <h2 class="sh-h"><span class="mono">04</span>The Signal — load, fallback, reduced motion</h2>
    <div class="st-grid">
      <figure><img src="assets/img/review/home-desktop-nogl.webp" alt="Homepage with WebGL unavailable: headline, links and a still render of the sculpture; mode buttons hidden." /><figcaption class="mono">No WebGL / context lost · still poster, controls hidden, text unchanged</figcaption></figure>
      <figure><img src="assets/img/review/home-desktop-nojs.webp" alt="Homepage with JavaScript disabled: the full page is present and readable." /><figcaption class="mono">JavaScript off · full content, poster, working links</figcaption></figure>
      <figure><img src="assets/img/review/home-desktop-ascii.webp" alt="Homepage hero with the sculpture in ASCII mode." /><figcaption class="mono">ASCII mode (also BUG’s suggestion)</figcaption></figure>
      <figure><div class="st-rm"><p class="mono">prefers-reduced-motion</p><ul><li>No arrival, no idle turn, no pointer tilt</li><li>Scroll pull-back disabled; mode changes are instant</li><li>Drag, arrow keys and mode buttons still work</li><li>Notes appear drawn; reveals appear in place</li><li>Live dot stops pulsing</li></ul></div><figcaption class="mono">Reduced motion contract</figcaption></figure>
    </div>
  </section>
</main>
</body></html>`;
writeFileSync(join(M, 'states.html'), states);
console.log('brand.html + states.html written');
