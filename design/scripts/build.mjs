// Bundles the SIGNAL runtime and copies licensed local fonts + source assets
// into milestone/assets. Run from design/: `npm run build`.
import { build } from 'esbuild';
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'milestone/assets');

await build({
  entryPoints: [join(root, 'src/signal/mount.ts')],
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2020',
  sourcemap: false,
  outfile: join(out, 'js/signal.js'),
  legalComments: 'eof',
  logLevel: 'info',
});

const fonts = [
  ['@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2', 'bricolage-grotesque-latin-wght.woff2'],
  ['@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2', 'bricolage-grotesque-latin-standard.woff2'],
  ['@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2', 'space-grotesk-latin-wght.woff2'],
  ['geist/dist/fonts/geist-sans/Geist-Variable.woff2', 'geist-variable.woff2'],
  ['@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2', 'ibm-plex-mono-400.woff2'],
  ['@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2', 'ibm-plex-mono-500.woff2'],
];
mkdirSync(join(out, 'fonts'), { recursive: true });
for (const [src, dst] of fonts) {
  const p = join(root, 'node_modules', src);
  if (!existsSync(p)) throw new Error('missing font ' + p);
  cpSync(p, join(out, 'fonts', dst));
}
console.log('fonts copied');
