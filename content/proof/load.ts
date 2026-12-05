import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { recordSchema, type ProofRecord } from './schema';

const DIR = path.join(process.cwd(), 'content/proof/records');
const PUBLIC = path.join(process.cwd(), 'public');

let cache: { all: ProofRecord[] } | null = null;

/** Reads and validates every record. Throws (failing the build) on any problem. */
export function loadAll(): ProofRecord[] {
  if (cache) return cache.all;
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json'));
  const seen = new Set<string>();
  const all = files.map((f) => {
    const raw = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    const parsed = recordSchema.safeParse(raw);
    if (!parsed.success) throw new Error(`content/proof/records/${f}: ${parsed.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    const r = parsed.data;
    if (`${r.id}.json` !== f) throw new Error(`content/proof/records/${f}: file name must be ${r.id}.json`);
    if (seen.has(r.id)) throw new Error(`Duplicate proof id ${r.id}`);
    seen.add(r.id);
    if (r.publish) {
      for (const m of r.media) {
        for (const p of [m.src, 'thumb' in m ? m.thumb : undefined]) {
          if (p && !fs.existsSync(path.join(PUBLIC, p))) throw new Error(`${r.id}: missing file public${p}`);
        }
      }
    }
    return r;
  });
  all.sort((a, b) => (b.date.localeCompare(a.date)) || a.order - b.order);
  cache = { all };
  return all;
}

export const published = () => loadAll().filter((r) => r.publish);
export const pendingCount = () => loadAll().filter((r) => !r.publish).length;
