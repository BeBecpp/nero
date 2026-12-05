// BUG — the companion. Generates the four pose variants + a die-cut sticker
// from shared parts so proportions stay identical across poses.
// Output: milestone/assets/brand/bug-*.svg  (run: node scripts/bug.mjs)
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(fileURLToPath(new URL('.', import.meta.url)), '../milestone/assets/brand');
mkdirSync(out, { recursive: true });

const INK = '#111113';
const FUR = '#EDE9E2';
const RED = '#FF6949';
const BONE = '#F1EEE7';

// Slight organic wobble on every line: same seed each time → stable art.
const filter = (id, seed = 4, scale = 1.8) => `
  <filter id="${id}" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${seed}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>
  </filter>`;

const line = `fill="${FUR}" stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;

// ---- head parts (head-local coordinates, from the supplied bug.svg) ---------
const ears = {
  flop: `<path d="M91 45 Q66 24 37 55 Q16 81 35 113 Q47 126 60 108 Q80 86 91 45Z"/>`,
  flopSleepy: `<path d="M88 50 Q60 40 38 70 Q24 96 40 122 Q52 130 62 112 Q78 90 88 50Z"/>`,
  up: `<path d="M144 41 Q148 11 176 21 Q195 40 178 75Z"/>`,
  upAlert: `<path d="M142 40 Q141 4 171 9 Q196 30 180 74Z"/>`,
};
const skull = `<path d="M61 82 Q61 48 97 39 Q113 30 138 38 Q166 37 177 72 L185 104 Q190 137 158 152 Q122 169 83 149 Q53 133 55 104Z"/>`;
// scruffy tufts that break the clean outline
const tufts = `
  <path d="M104 40 L109 27 L115 38 L122 25 L127 39" fill="${FUR}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M183 111 L193 116 L184 122 L191 130 L180 131" fill="${FUR}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M58 118 L48 124 L58 128 L52 137 L63 135" fill="${FUR}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;

const faces = {
  smug: `
    <g stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M84 91 l14 5 M143 95 l14 -6"/><path d="M116 120 Q122 129 130 122 Q138 128 145 120"/><path d="M130 113 L130 122"/></g>
    <g fill="${INK}"><ellipse cx="95" cy="104" rx="4.8" ry="7.6"/><ellipse cx="148" cy="103" rx="4.8" ry="7.6"/><path d="M120 108 Q130 102 140 108 Q140 118 130 119 Q121 117 120 108Z"/></g>`,
  focus: `
    <g stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M83 95 l16 3 M142 97 l16 -4"/><path d="M121 124 Q130 120 140 124"/></g>
    <g fill="${INK}"><path d="M89 104 q7 -3 13 0 q-1 8 -6.5 8 q-5.5 0 -6.5 -8Z"/><path d="M142 103 q7 -3 13 0 q-1 8 -6.5 8 q-5.5 0 -6.5 -8Z"/><path d="M121 109 Q130 104 139 109 Q139 117 130 118 Q122 116 121 109Z"/></g>`,
  found: `
    <g stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M85 88 l13 2 M144 92 q7 -6 14 -5"/><path d="M88 104 q7 -7 14 0"/></g>
    <g fill="${INK}"><ellipse cx="149" cy="102" rx="5" ry="8"/><path d="M121 108 Q131 102 141 108 Q141 117 131 118 Q122 116 121 108Z"/></g>
    <path d="M114 124 Q131 146 150 123 Q131 128 114 124Z" fill="${RED}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
  asleep: `
    <g stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M86 108 q8 6 16 0"/><path d="M140 106 q8 6 16 0"/><path d="M121 126 q9 4 17 -1"/></g>
    <g fill="${INK}"><path d="M121 112 Q130 107 139 112 Q139 119 130 120 Q122 118 121 112Z"/></g>`,
};

const bandana = `
  <path d="M78 147 Q109 158 156 147 L138 181Z" fill="${RED}"/>
  <path d="M87 148 Q65 132 60 149 Q63 160 86 158 M87 155 Q65 167 73 176 Q89 175 96 161" fill="${RED}"/>`;

function head({ face = 'smug', ear = 'flop', up = 'up', withBandana = true } = {}) {
  return `<g ${line}>${ears[ear]}${ears[up]}${skull}${withBandana ? bandana : ''}</g>${tufts}${faces[face]}`;
}

// ---- poses ------------------------------------------------------------------
const sitBody = `
  <g ${line}>
    <path d="M60 166 C29 166 16 140 30 130 Q42 151 61 148"/>
    <path d="M91 128 C67 138 63 161 66 186 Q58 204 81 205 L155 205 Q175 205 169 186 L158 145Z"/>
    <path d="M84 170 Q81 189 84 202 M139 171 Q144 191 140 202" fill="none"/>
  </g>`;

const pops = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})" stroke="${RED}" stroke-width="5" stroke-linecap="round"><path d="M0 0 l7 -13 M10 13 l14 -5 M5 27 l11 5"/></g>`;
const shadow = (x1, x2, y) => `<path d="M${x1} ${y} Q${(x1 + x2) / 2} ${y + 5} ${x2} ${y - 2}" stroke="${BONE}" stroke-width="3" stroke-linecap="round" opacity=".45" fill="none"/>`;

const poses = {
  idle: {
    label: 'BUG, idle: a small white dog sitting, one ear floppy, one upright, orange bandana, quietly confident.',
    art: `${sitBody}<g>${head({ face: 'smug' })}</g>${pops(195, 47)}${shadow(51, 181, 213)}`,
  },
  typing: {
    label: 'BUG, typing: the dog leans over a small laptop with a focused frown; a prompt glows on the screen.',
    art: `
      <g transform="translate(-14 26) scale(.82)">${`<g ${line}><path d="M60 170 C31 172 20 148 33 138 Q45 156 63 152"/><path d="M88 128 C66 140 60 168 70 196 L170 198 Q178 170 160 145Z"/></g>`}${head({ face: 'focus' })}</g>
      <g ${line}>
        <path d="M128 206 L226 206 L218 196 L136 196Z" fill="${INK}"/>
        <path d="M148 196 L160 126 L226 120 L216 196Z" fill="#1d1d21"/>
        <path d="M166 144 l12 9 l-12 9" fill="none" stroke="${RED}" stroke-width="5"/>
        <path d="M184 166 h16" stroke="${BONE}" stroke-width="5"/>
      </g>
      <g ${line}><path d="M104 192 q14 -10 30 -2 q2 10 -10 13 l-18 0 q-8 -4 -2 -11Z"/><path d="M70 196 q14 -9 28 -1 q0 10 -12 11 l-14 0 q-7 -4 -2 -10Z"/></g>
      ${pops(200, 70, 8)}${shadow(26, 226, 214)}`,
  },
  found: {
    label: 'BUG, found it: the dog raises a paw and points at a tiny vermilion bug, mouth open, tail wagging.',
    art: `
      <g ${line}>
        <path d="M60 166 C26 160 18 130 32 122 Q44 146 61 148"/>
        <path d="M91 128 C67 138 63 161 66 186 Q58 204 81 205 L155 205 Q175 205 169 186 L158 145Z"/>
        <path d="M84 170 Q81 189 84 202" fill="none"/>
        <path d="M150 150 Q172 128 190 104 Q199 96 205 104 Q208 113 198 121 Q178 145 160 168Z"/>
      </g>
      <g>${head({ face: 'found', up: 'upAlert' })}</g>
      <g transform="translate(206 66) rotate(18)">
        <g stroke="${INK}" stroke-width="3.5" stroke-linecap="round"><path d="M-12 -6 l-8 -5 M-12 2 h-9 M-12 9 l-8 5 M12 -6 l8 -5 M12 2 h9 M12 9 l8 5 M-4 -13 l-4 -7 M4 -13 l4 -7"/></g>
        <rect x="-12" y="-13" width="24" height="28" rx="6" fill="${RED}" stroke="${INK}" stroke-width="4"/>
        <path d="M0 -12 V14" stroke="${INK}" stroke-width="3"/>
        <circle cx="-5" cy="2" r="2.2" fill="${INK}"/><circle cx="5" cy="7" r="2.2" fill="${INK}"/>
      </g>
      <g stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"><path d="M16 150 q-6 8 -2 16 M8 142 q-9 12 -3 26"/></g>
      ${pops(214, 30, -20)}${shadow(51, 181, 213)}`,
  },
  asleep: {
    label: 'BUG, asleep: the dog curled up with its head on its paws, eyes shut, three small z’s drifting up.',
    art: `
      <g ${line}>
        <path d="M30 206 Q14 160 60 150 Q118 138 176 160 Q214 176 210 206Z"/>
        <path d="M196 196 Q228 192 224 172 Q216 182 200 182" />
      </g>
      <g transform="translate(-4 74) scale(.72) rotate(-8 120 120)">${head({ face: 'asleep', ear: 'flopSleepy' })}</g>
      <g ${line}><path d="M58 204 q10 -12 30 -6 q4 8 -6 10Z"/><path d="M96 206 q12 -12 32 -5 q3 8 -8 9Z"/></g>
      <g fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M150 112 h12 l-12 13 h12"/><path d="M172 88 h15 l-15 16 h15"/><path d="M198 58 h18 l-18 20 h18"/>
      </g>
      ${shadow(26, 214, 214)}`,
  },
};

function svg(pose, { sticker = false } = {}) {
  const p = poses[pose];
  const id = `ink-${pose}${sticker ? '-s' : ''}`;
  const art = `<g filter="url(#${id})">${p.art}</g>`;
  // Die-cut sticker: the same art drawn first as a thick bone silhouette.
  const cut = sticker
    ? `<g filter="url(#${id})" stroke="${BONE}" stroke-width="22" stroke-linejoin="round" fill="${BONE}">${p.art
        .replace(/fill="[^"]*"/g, `fill="${BONE}"`)
        .replace(/stroke="[^"]*"/g, `stroke="${BONE}"`)
        .replace(/stroke-width="[^"]*"/g, 'stroke-width="22"')
        .replace(/opacity="[^"]*"/g, '')}</g>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${sticker ? "-18 -18 276 276" : "0 0 240 240"}" role="img" aria-label="${p.label}">
  <defs>${filter(id)}</defs>
  ${cut}
  ${art}
</svg>
`;
}

for (const pose of Object.keys(poses)) {
  writeFileSync(join(out, `bug-${pose}.svg`), svg(pose));
}
writeFileSync(join(out, 'bug-sticker.svg'), svg('idle', { sticker: true }));
for (const pose of ['typing', 'found', 'asleep']) writeFileSync(join(out, `bug-sticker-${pose}.svg`), svg(pose, { sticker: true }));
console.log('BUG variants written to', out);
