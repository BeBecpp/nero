// Builds milestone/home.html (hero + chapter 01 + chapter 02).
// Content is drawn from content/PERSONAL_STORY.md, content/PROJECTS.md and the
// public project repositories (see docs/evidence-inventory.md). Anything not
// yet verified is visibly marked "to confirm" instead of being invented.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { noteSVG } from './hand.mjs';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');

const arrowSE = `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 3v9H3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`;
const arrowNE = `<svg viewBox="0 0 14 14" aria-hidden="true" width="12" height="12"><path d="M3 11L11 3M4 3h7v7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
const mark = `<svg viewBox="0 0 160 160" aria-hidden="true"><path fill="none" stroke="#F1EEE7" stroke-width="17" stroke-linecap="square" stroke-linejoin="round" d="M40 116V44L120 116V44"/><path stroke="#FF6949" stroke-width="10" stroke-linecap="square" d="M104 30h26"/></svg>`;

// ---- handwritten marginalia -------------------------------------------------
const noteHero = noteSVG({
  text: 'in that order. mostly.',
  seed: 11,
  size: 0.62,
  className: 'note-hero draw',
  box: [205, 200],
  pad: 4,
  arrow: { from: [46, 32], to: [64, 170], bow: -0.38, seed: 5, head: 11 },
  label: 'Handwritten note: in that order. mostly.',
});
const noteHeroM = noteSVG({ text: 'in that order. mostly.', seed: 11, size: 0.5, className: 'note-hero-m draw', label: 'Handwritten note: in that order. mostly.' });
const noteZev = noteSVG({
  text: 'logo pending - plain text until official',
  seed: 23,
  size: 0.5,
  className: 'note-zev draw',
  label: 'Handwritten note: logo pending, plain text until official',
  strokeWidth: 1.9,
});

// ---- diagrams (white-on-black schematics, mono labels) ----------------------
const box = (x, y, w, h, label, sub = '', opts = {}) => `
  <g transform="translate(${x} ${y})">
    <rect width="${w}" height="${h}" rx="6" fill="${opts.fill ?? '#111114'}" stroke="${opts.stroke ?? '#4a4a52'}" ${opts.dash ? 'stroke-dasharray="4 4"' : ''}/>
    <text x="12" y="${sub ? h / 2 - 3 : h / 2 + 4}" fill="${opts.color ?? '#F1EEE7'}" font-family="IBM Plex Mono, monospace" font-size="11" letter-spacing=".08em">${label}</text>
    ${sub ? `<text x="12" y="${h / 2 + 13}" fill="#8f8f94" font-family="IBM Plex Mono, monospace" font-size="10">${sub}</text>` : ''}
  </g>`;
const wire = (d, color = '#6a6a72') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.2" marker-end="url(#ah)"/>`;
const defs = (id = 'ah', color = '#6a6a72') => `<defs><marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8" fill="none" stroke="${color}" stroke-width="1.2"/></marker><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke="#3a3a40" stroke-width="2"/></pattern></defs>`;

const zevDiagram = `
<svg class="diagram" viewBox="0 0 660 330" role="img" aria-labelledby="zevd-t zevd-d">
  <title id="zevd-t">ZEVQORA concept diagram</title>
  <desc id="zevd-d">A request reaches an expensive model call. Lighter candidates — a deterministic rule, a cache, a smaller model — are replayed against representative traffic and measured for quality, latency and cost. A human reviews the comparison before anything ships.</desc>
  ${defs()}
  ${box(0, 140, 104, 46, 'REQUEST', 'from the app')}
  <g transform="translate(140 126)"><rect width="150" height="74" rx="6" fill="url(#hatch)" stroke="#6a6a72"/><rect x="1" y="1" width="148" height="72" rx="5" fill="#111114" opacity=".55"/>
    <text x="12" y="30" fill="#F1EEE7" font-family="IBM Plex Mono, monospace" font-size="11" letter-spacing=".08em">LLM CALL</text>
    <text x="12" y="48" fill="#8f8f94" font-family="IBM Plex Mono, monospace" font-size="10">the expensive path</text></g>
  ${wire('M104 163 H136')}
  ${box(140, 18, 150, 34, 'RULE', '', { dash: true })}
  ${box(140, 62, 150, 34, 'CACHE', '', { dash: true })}
  ${box(140, 238, 150, 34, 'SMALLER MODEL', '', { dash: true })}
  <text x="140" y="12" fill="#8f8f94" font-family="IBM Plex Mono, monospace" font-size="10" letter-spacing=".08em">LIGHTER CANDIDATES</text>
  ${wire('M290 35 C330 35 320 150 346 156')}
  ${wire('M290 79 C320 79 320 155 346 160')}
  ${wire('M290 163 H346')}
  ${wire('M290 255 C330 255 320 172 346 168')}
  ${box(350, 128, 132, 70, 'REPLAY', 'quality · latency · cost')}
  ${wire('M482 163 H514')}
  <g transform="translate(518 128)"><rect width="128" height="70" rx="6" fill="#1a0f0c" stroke="#FF6949"/>
    <text x="12" y="30" fill="#FF6949" font-family="IBM Plex Mono, monospace" font-size="11" letter-spacing=".08em">HUMAN REVIEW</text>
    <text x="12" y="48" fill="#b9b6b1" font-family="IBM Plex Mono, monospace" font-size="10">approve / reject</text></g>
  <text x="518" y="226" fill="#8f8f94" font-family="IBM Plex Mono, monospace" font-size="10">nothing ships unreviewed</text>
</svg>`;

const vbox = (y, label, sub, o = {}) => box(20, y, 260, 46, label, sub, o);
const vline = (y1, y2) => `<path d="M150 ${y1} V${y2 - 4}" fill="none" stroke="#6a6a72" stroke-width="1.2" marker-end="url(#ahv)"/>`;
const zevDiagramV = `
<svg class="diagram diagram--v" viewBox="0 0 300 470" aria-hidden="true">
  ${defs('ahv')}
  ${vbox(4, 'REQUEST', 'from the app')}
  ${vline(50, 74)}
  <g transform="translate(20 74)"><rect width="260" height="50" rx="6" fill="url(#hatch)" stroke="#6a6a72"/><rect x="1" y="1" width="258" height="48" rx="5" fill="#111114" opacity=".55"/>
    <text x="12" y="22" fill="#F1EEE7" font-family="IBM Plex Mono, monospace" font-size="12" letter-spacing=".08em">LLM CALL</text>
    <text x="12" y="39" fill="#8f8f94" font-family="IBM Plex Mono, monospace" font-size="11">the expensive path</text></g>
  ${vline(124, 150)}
  <text x="280" y="146" text-anchor="end" fill="#8f8f94" font-family="IBM Plex Mono, monospace" font-size="10" letter-spacing=".08em">LIGHTER CANDIDATES</text>
  ${box(20, 154, 80, 34, 'RULE', '', { dash: true })}${box(110, 154, 80, 34, 'CACHE', '', { dash: true })}${box(200, 154, 80, 34, 'SMALL', '', { dash: true })}
  ${vline(188, 214)}
  ${vbox(214, 'REPLAY', 'quality · latency · cost')}
  ${vline(260, 286)}
  ${vbox(286, 'HUMAN REVIEW', 'approve / reject', { stroke: '#FF6949', fill: '#1a0f0c', color: '#FF6949' })}
  <text x="20" y="356" fill="#8f8f94" font-family="IBM Plex Mono, monospace" font-size="11">nothing ships unreviewed</text>
</svg>`;

const duremDiagram = `
<svg class="diagram" viewBox="0 0 300 230" role="img" aria-labelledby="dd-t dd-d">
  <title id="dd-t">DUREM AI routing schematic</title>
  <desc id="dd-d">A question goes to a router. General questions go to a local language model. Policy-sensitive questions pass rules, retrieval, access control, effective-date filtering and source validation before an answer is given.</desc>
  ${defs('ah2')}
  ${box(0, 92, 78, 40, 'ASK')}
  ${box(104, 92, 78, 40, 'ROUTER')}
  <path d="M78 112 H100" fill="none" stroke="#6a6a72" stroke-width="1.2" marker-end="url(#ah2)"/>
  ${box(208, 8, 92, 40, 'LOCAL LLM')}
  <text x="208" y="62" fill="#8f8f94" font-family="IBM Plex Mono, monospace" font-size="9.5">general question</text>
  <path d="M182 104 C196 100 194 30 204 28" fill="none" stroke="#6a6a72" stroke-width="1.2" marker-end="url(#ah2)"/>
  <path d="M182 120 C196 124 194 150 204 152" fill="none" stroke="#a8b8ff" stroke-width="1.2" marker-end="url(#ah2)"/>
  <g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#F1EEE7">
    <rect x="208" y="108" width="92" height="118" rx="6" fill="#0f1016" stroke="#a8b8ff"/>
    <text x="216" y="126" fill="#a8b8ff">POLICY PATH</text>
    <text x="216" y="146">rules</text><text x="216" y="162">retrieval</text><text x="216" y="178">access</text><text x="216" y="194">effective date</text><text x="216" y="210">source check</text>
  </g>
</svg>`;

const dollyDiagram = `
<svg class="diagram" viewBox="0 0 320 210" role="img" aria-labelledby="dl-t dl-d">
  <title id="dl-t">Dolly readiness gate schematic</title>
  <desc id="dl-d">Two cameras, the stereo microphone receiver, OBS scene readback and local Whisper each report real readiness. Recording stays disabled until every required check passes; in this example the speech model is not yet downloaded, so Record is blocked.</desc>
  ${defs('ah3')}
  <g font-family="IBM Plex Mono, monospace" font-size="10" letter-spacing=".06em">
    ${[['CAMERA A', 'ok'], ['CAMERA B', 'ok'], ['MIC PRO · 48k ST', 'ok'], ['OBS · READBACK', 'ok'], ['WHISPER · MODEL', 'missing']]
      .map(([l, s], i) => `<g transform="translate(0 ${8 + i * 38})"><rect width="148" height="28" rx="5" fill="#111114" stroke="${s === 'ok' ? '#4a4a52' : '#FF6949'}"/><text x="10" y="18" fill="#F1EEE7">${l}</text><text x="138" y="18" text-anchor="end" fill="${s === 'ok' ? '#8f8f94' : '#FF6949'}">${s === 'ok' ? '✓' : '×'}</text>
        <path d="M148 14 C176 14 172 ${96 - 8 - i * 38} 196 ${96 - 8 - i * 38 + (i - 2) * 4}" fill="none" stroke="${s === 'ok' ? '#55555c' : '#FF6949'}" stroke-width="1.1"/></g>`)
      .join('')}
    <rect x="198" y="72" width="54" height="64" rx="6" fill="#111114" stroke="#6a6a72"/><text x="225" y="100" text-anchor="middle" fill="#F1EEE7">GATE</text><text x="225" y="116" text-anchor="middle" fill="#FF6949">4/5</text>
    <path d="M252 104 H268" fill="none" stroke="#55555c" stroke-width="1.2" marker-end="url(#ah3)"/>
    <rect x="272" y="86" width="48" height="36" rx="18" fill="none" stroke="#3a3a40" stroke-dasharray="3 3"/><text x="296" y="108" text-anchor="middle" fill="#6a6a72">REC</text>
  </g>
</svg>`;

// ---- page -------------------------------------------------------------------
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>Nero — Build. Break. Repeat.</title>
  <meta name="description" content="Nero (Bayarbayasgalan Enkhtulga) — student technical founder and independent builder from Mongolia. AI systems, defensive security, research, and the strange problems that turn curiosity into code." />
  <meta name="theme-color" content="#0b0b0d" />
  <link rel="icon" href="assets/brand/nero-mark.svg" type="image/svg+xml" />
  <link rel="preload" href="assets/fonts/bricolage-grotesque-latin-standard.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="assets/fonts/geist-variable.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="assets/img/signal-poster.webp" as="image" />
  <link rel="stylesheet" href="assets/css/tokens.css" />
  <link rel="stylesheet" href="assets/css/signal.css" />
  <link rel="stylesheet" href="assets/css/home.css" />
  <script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="sr-only" href="#main">Skip to content</a>

<header class="nav" data-nav>
  <div class="wrap">
    <a class="brand" href="#top" aria-label="Nero — home">${mark}<b>nero<i>.</i></b></a>
    <nav aria-label="Primary">
      <ul class="nav__links">
        <li><a href="#work" data-nav-link>Work</a></li>
        <li><a href="#story" data-nav-link>Story</a></li>
        <li><a href="#proof" data-nav-link>Proof</a></li>
        <li><a href="#lab" data-nav-link>Lab</a></li>
      </ul>
    </nav>
    <a class="nav__contact" href="#contact">Contact ${arrowNE}</a>
    <button class="nav__menu" type="button" aria-haspopup="dialog" aria-controls="drawer" data-open-drawer><i></i>Menu</button>
  </div>
</header>

<dialog class="drawer" id="drawer" aria-label="Menu" data-drawer>
  <div class="drawer__top"><span class="mono">Menu</span><button type="button" class="ctl" data-close-drawer>Close</button></div>
  <nav aria-label="Primary (mobile)">
    <a href="#work">Work</a><a href="#story">Story</a><a href="#proof">Proof</a><a href="#lab">Lab</a><a href="#contact">Contact ${arrowNE}</a>
  </nav>
  <p class="mono drawer__foot">Research · CTF · Journal live under Work and Lab</p>
  <img src="assets/brand/bug-sticker.svg" alt="" class="drawer__bug" width="96" height="96" />
</dialog>

<main id="main">
  <section class="hero" id="top" data-signal-scroll aria-labelledby="h1">
    <div class="wrap">
      <div class="hero__meta mono"><span>Student founder · Mongolia</span><span>After hours — archive 001 / 2026</span></div>
      <div class="hero__grid">
        <div class="hero__copy">
          <p class="hello mono">Hey, internet. I’m Nero.</p>
          <h1 class="h1" id="h1"><span>Build<span class="dot">.</span></span><span class="b">Break<span class="dot">.</span>${noteHero}</span><span class="r">Repeat<span class="dot">.</span></span></h1>
          ${noteHeroM}
          <p class="intro">I’m <strong>Bayarbayasgalan Enkhtulga</strong>, a student technical founder and independent builder from Mongolia. I explore AI systems, defensive security, and the strange problems that turn curiosity into code.</p>
          <div class="cta">
            <a class="btn" href="#work">Explore my work ${arrowSE}</a>
            <a class="link" href="#lab">Enter the lab <span aria-hidden="true">→</span></a>
          </div>
        </div>

        <figure class="hero__figure signal" data-signal aria-labelledby="fig1">
          <figcaption class="signal__meta mono" id="fig1"><span>Fig. 001 — The Signal</span><span>Real-time · drag me</span></figcaption>
          <div class="signal__stage" data-signal-stage tabindex="0" role="group" aria-roledescription="interactive 3D object"
               aria-label="THE SIGNAL: an open, twisted ribbon of three interlocking arcs — bone-white on one face, charcoal on the other — with a small vermilion inlay beside the gap. Drag or use arrow keys to rotate, space to pause, R to reset.">
            <img class="signal__poster" src="assets/img/signal-poster.webp" alt="" width="1600" height="1400" fetchpriority="high" decoding="async" />
          </div>
          <div class="signal__controls">
            <div class="seg" role="group" aria-label="Render mode">
              <button type="button" data-mode="solid" aria-pressed="true">Solid</button>
              <button type="button" data-mode="wire" aria-pressed="false">Wire</button>
              <button type="button" data-mode="ascii" aria-pressed="false">ASCII</button>
            </div>
            <button type="button" class="ctl" data-play aria-pressed="false"><span data-label>Pause</span></button>
            <button type="button" class="ctl" data-reset>Reset</button>
            <span class="signal__fallback-note mono">Still frame — 3D unavailable here</span>
            <span class="signal__hint mono">←→ to turn</span>
            <span class="sr-only" aria-live="polite" data-live></span>
          </div>
          <button type="button" class="bug-peek" data-bug-ascii aria-label="BUG suggests: try ASCII mode">
            <img src="assets/brand/bug-sticker.svg" alt="" width="74" height="74" /><span class="tip" aria-hidden="true">psst — try ASCII mode?</span>
          </button>
        </figure>
      </div>

      <div class="status mono">
        <p class="status__now" style="margin:0"><span class="live-dot" aria-hidden="true"></span>Currently building ZEVQORA <em>— making AI lighter.</em></p>
        <span class="disc">AI systems / defensive security / research / robotics</span>
        <a class="status__down" href="#work">01 · Work <span aria-hidden="true">↓</span></a>
      </div>
    </div>
  </section>

  <section class="chapter" id="work" aria-labelledby="ch1">
    <div class="wrap">
      <div class="chapter__head reveal">
        <p class="chapter__no mono" style="margin:0"><b>Ch. 01</b> Currently building</p>
        <p class="chapter__aside mono" style="margin:0">Status: in development<br/>Role: co-founder (title tbc)</p>
      </div>

      <article class="zev reveal" aria-labelledby="ch1">
        <div class="zev__copy">
          <p class="zev__name">ZEVQORA <small>/ LLM optimisation</small></p>
          <h2 class="h2" id="ch1">Make AI lighter.</h2>
          <p class="zev__lede">An optimisation engineer for LLM applications. ZEVQORA finds the expensive paths in an AI product, tries deterministic or cheaper alternatives, replays representative traffic to measure the trade-offs — and leaves every change for a human to approve.</p>
          <ol class="steps">
            <li><span>01</span>Find the expensive execution path</li>
            <li><span>02</span>Propose a lighter candidate</li>
            <li><span>03</span>Replay it: quality, latency, cost</li>
            <li><span>04</span>A human approves — or doesn’t</li>
          </ol>
          <div class="zev__foot">
            <a class="link" href="/work/zevqora">Read the build log <span aria-hidden="true">→</span></a>
            <span class="zev__honest mono">No customers or savings claimed. Numbers arrive with the replay harness.</span>
          </div>
        </div>
        <figure class="zev__fig" style="margin:0">
          <figcaption class="mono"><span>Fig. 002 — How it should work</span><span>Concept diagram · not product UI</span></figcaption>
          ${zevDiagram}
          ${zevDiagramV}
        </figure>
        ${noteZev}
      </article>
    </div>
  </section>

  <section class="chapter work" aria-labelledby="ch2">
    <div class="wrap">
      <div class="chapter__head reveal">
        <p class="chapter__no mono" style="margin:0"><b>Ch. 02</b> Selected work</p>
        <p class="chapter__aside mono" style="margin:0">4 of the archive · curated</p>
        <h2 class="h2 ch2-title" id="ch2">Things I built, broke, and wrote down.</h2>
        <p class="ch2-all"><a class="link" href="/work">All work →</a></p>
      </div>

      <!-- 02.1 PARALLAX X — full-width feature -->
      <article class="proj proj--feature reveal" aria-labelledby="p-px">
        <a class="proj__media" href="/work/parallax-x" aria-label="PARALLAX X case study">
          <div class="frame frame--main"><img src="assets/projects/parallax-x-explore-1440.webp" width="1440" height="900" loading="lazy" alt="PARALLAX X explorer: MOLA shaded relief of the Medusae Fossae region with a location selector, rover preview and a banner reporting that the pre-registered validation failed." /></div>
          <div class="frame frame--phone"><img src="assets/projects/parallax-x-explore-mobile.webp" width="390" height="844" loading="lazy" alt="" /></div>
        </a>
        <div class="proj__meta">
          <div class="m1">
            <p class="proj__idx mono" style="margin:0"><b>02.1</b> 2026 · Team project · NASA Space Apps</p>
            <h3 class="proj__title" id="p-px"><img class="wordmark" src="assets/projects/parallax-x-wordmark.svg" alt="PARALLAX X" width="180" height="31" /></h3>
          </div>
          <div class="m2">
            <p class="proj__line">Find the right Earth experiment for Mars.</p>
            <p class="proj__body">An evidence-first Mars–Earth analog explorer for the wind-carved yardangs of Medusae Fossae. Its own pre-registered validation failed — and the app says so on screen instead of hiding it.</p>
          </div>
          <div class="m3">
            <dl class="facts">
              <dt>Stack</dt><dd>Next.js · React · Three.js · DEM pipeline</dd>
              <dt>Role</dt><dd class="todo">team member — contribution to confirm</dd>
              <dt>Credit</dt><dd>PARALLAX X team · concept films by Khuslen</dd>
            </dl>
            <div class="links"><a class="link" href="/work/parallax-x">Case study →</a><a class="link" href="https://parallax-x-lyart.vercel.app" rel="noopener">Live app ↗</a><a class="link" href="https://github.com/BeBecpp/PARALLAX-X" rel="noopener">Source ↗</a></div>
          </div>
        </div>
      </article>

      <!-- 02.2 GlyphProof-MN — research, media left -->
      <article class="proj proj--split reveal" aria-labelledby="p-gp">
        <a class="proj__media" href="/work/glyphproof-mn" aria-label="GlyphProof-MN case study">
          <div class="cert" aria-label="Excerpt of a real GlyphProof-MN counterexample certificate">
            <div class="cert__head"><span>glyphproof-certificate-v1</span><span>gp-core-0.1</span></div>
            <div class="cert__pair"><span class="mn" lang="mn-Mong">ᠠ</span><span class="cp">U+1820</span><span class="vs">vs</span><span class="mn" lang="mn-Mong">ᠡ</span><span class="cp">U+1821</span></div>
            <table>
              <tr><td>L0R0</td><td>isol ≠ isol</td><td class="neq">first divergence</td></tr>
              <tr><td>L1R0</td><td>fin ≠ fin</td><td>differs</td></tr>
              <tr><td>L0R1</td><td>init ≠ init</td><td>differs</td></tr>
              <tr><td>L1R1</td><td>med ≠ med</td><td>differs</td></tr>
            </table>
            <div class="cert__foot"><span>equivalent: <b class="neq">false</b></span><span>sha256 dcde9427…9651</span></div>
          </div>
          <figure class="fig-back" style="margin:0"><img src="assets/projects/glyphproof-selector-equivalence.webp" width="1188" height="684" loading="lazy" alt="Bar chart from the GlyphProof-MN run: base letters where a variation selector collapses to the plain base — FVS1 17, FVS2 27, FVS3 32, FVS4 0." /></figure>
        </a>
        <div class="proj__meta">
          <p class="proj__idx mono" style="margin:0"><b>02.2</b> 2026 · Research prototype</p>
          <h3 class="proj__title" id="p-gp">GlyphProof-MN</h3>
          <p class="proj__line">Can a rendering claim carry its own proof?</p>
          <p class="proj__body">A formal-methods prototype for contextual equivalence in Traditional Mongolian shaping: a finite-context symbolic model emits a certificate or a counterexample, and a real HarfBuzz renderer acts as the observational oracle.</p>
          <dl class="facts">
            <dt>Run</dt><dd>1,400 candidates × 4 boundary contexts = 5,600 shaping runs</dd>
            <dt>Scope</dt><dd>GP-Core only · not peer-reviewed · not all of UTN #57</dd>
          </dl>
          <div class="links"><a class="link" href="https://github.com/BeBecpp/GlyphProof-mn/blob/main/paper/GlyphProof-MN.pdf" rel="noopener">Paper ↗</a><a class="link" href="https://github.com/BeBecpp/GlyphProof-mn" rel="noopener">Source ↗</a></div>
        </div>
      </article>

      <!-- 02.3 + 02.4 paired -->
      <div class="pair">
        <article class="reveal" aria-labelledby="p-dr">
          <a class="panel" href="/work/durem-ai" aria-label="DUREM AI case study">
            <span class="mono tag">02.3 · Local-first assistant</span>
            <div class="durem"><img src="assets/projects/durem-ai-mascot.svg" alt="Дүрмээ, DUREM AI’s own mascot: a tan dog in a jacket and blue tie with an approval badge." width="240" height="240" loading="lazy" />${duremDiagram}</div>
          </a>
          <p class="proj__idx mono" style="margin:0"><b>DUREM AI</b> 2026 · Prototype</p>
          <p class="proj__line">Knowledge with boundaries.</p>
          <p class="proj__body">General questions go to a local model; policy questions take a stricter path of rules, retrieval, access control, effective dates and source checks. Demo uses synthetic policies only.</p>
          <div class="links"><a class="link" href="/work/durem-ai">Case study →</a><a class="link" href="https://github.com/BeBecpp/Durem_AI" rel="noopener">Source ↗</a></div>
        </article>
        <article class="reveal" aria-labelledby="p-do">
          <a class="panel" href="/work/dolly" aria-label="Dolly case study">
            <span class="mono tag">02.4 · AdventureX 2026</span><span class="mono tag-r">Schematic from README</span>
            ${dollyDiagram}
          </a>
          <p class="proj__idx mono" style="margin:0"><b id="p-do">Dolly</b> 2026 · Team build, Hangzhou</p>
          <p class="proj__line">Directing with less friction.</p>
          <p class="proj__body">A local-first production system for two cameras, a stereo mic, OBS and local transcription. Nothing is simulated: if a device or model is missing, the dependent action stays disabled.</p>
          <div class="links"><a class="link" href="/work/dolly">Case study →</a><a class="link" href="https://github.com/BeBecpp/Dolly_adx26" rel="noopener">Source ↗</a></div>
        </article>
      </div>

      <div class="next reveal">
        <p class="mono">End of milestone frame. Ch. 03 Proof · 04 Story · 05 Lab · Contact are designed after this direction is approved.</p>
        <img class="bug-sleep" src="assets/brand/bug-sticker-asleep.svg" alt="" width="120" height="120" loading="lazy" />
      </div>
    </div>
  </section>
  <span id="story"></span><span id="proof"></span><span id="lab"></span><span id="contact"></span>
</main>

<script type="module" src="assets/js/signal.js"></script>
<script type="module" src="assets/js/home.js"></script>
</body>
</html>
`;

writeFileSync(join(root, 'milestone/home.html'), html);
console.log('home.html written');
