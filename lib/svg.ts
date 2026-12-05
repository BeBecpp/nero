import 'server-only';
import fs from 'node:fs';
import path from 'node:path';

/** Inline a schematic from content/diagrams at build time (so it inherits page fonts and colours). */
export function diagram(name: string): string {
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`bad diagram name ${name}`);
  return fs.readFileSync(path.join(process.cwd(), 'content/diagrams', `${name}.svg`), 'utf8');
}
