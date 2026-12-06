#!/usr/bin/env node
// File-level checks for THE VAULT (schema checks run in the build via content/proof/load.ts).
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dir = path.join(root, 'content/proof/records');
const MAX = 8 * 1024 * 1024;
const OK = /\.(png|jpe?g|webp|pdf|json)$/i;
let errors = 0;
const fail = (m) => { errors++; console.error('✗ ' + m); };
const ids = new Set();

for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  let r;
  try { r = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { fail(`${f}: invalid JSON (${e.message})`); continue; }
  if (r.id + '.json' !== f) fail(`${f}: id "${r.id}" must match the file name`);
  if (ids.has(r.id)) fail(`${f}: duplicate id`);
  ids.add(r.id);
  for (const m of r.media ?? []) {
    for (const p of [m.src, m.thumb].filter(Boolean)) {
      const abs = path.join(root, 'public', p);
      if (!p.startsWith(`/proof/${r.id}/`)) fail(`${f}: ${p} must be under /proof/${r.id}/`);
      if (!OK.test(p)) fail(`${f}: ${p} has an unsupported type`);
      if (!fs.existsSync(abs)) { if (r.publish) fail(`${f}: missing public${p}`); continue; }
      if (fs.statSync(abs).size > MAX) fail(`${f}: ${p} is larger than 8 MB`);
    }
  }
  console.log(`${r.publish ? '●' : '○'} ${r.id} — ${r.evidence}${r.publish ? '' : ' (not published)'}`);
}

// Stray folders in public/proof that no record references.
const pub = path.join(root, 'public/proof');
if (fs.existsSync(pub)) for (const d of fs.readdirSync(pub)) if (!ids.has(d)) fail(`public/proof/${d} has no record`);

if (errors) { console.error(`\n${errors} problem(s).`); process.exit(1); }
console.log('\nVault files OK.');
