# NERO / AFTER HOURS: design milestone 01

The Gate 1 deliverable: the visual direction, waiting for the owner's approval before the production build starts. It is a static workspace, deliberately separate from the Next.js app at the repo root. Nothing here is imported by, or deployed with, the site.

Start with **`milestone/index.html`**, the review board. It links to everything else.

| Page | What it is |
|---|---|
| `milestone/index.html` | Review board: rationale, desktop and mobile frames, SIGNAL spec, storyboard, timing table, fallbacks, evidence, owner questions, limits |
| `milestone/home.html` | The homepage itself (hero + Ch.01 ZEVQORA + Ch.02 selected work), responsive from 390 to 1440+ |
| `milestone/signal.html` | Playable THE SIGNAL test: modes, pause/reset, keyboard, triangle count |
| `milestone/brand.html` | Identity system: marks, palette with measured contrast, type proof, grid/space/radius/glass, BUG, SIGNAL modes |
| `milestone/states.html` | Nav states, drawer, buttons/links/toggles, contact form states, SIGNAL fallbacks |
| `milestone/capture.html` | Full-bleed stage used by the render script (no UI) |

## Run it

```bash
cd design
npm install
npm run build        # bundles src/signal → milestone/assets/js/signal.js, copies fonts
npm run serve        # http://localhost:4173 (static, dependency-free)
```

Generators (each output is committed, so you only rerun them after editing the source):

```bash
node scripts/bug.mjs      # BUG poses + die-cut stickers → milestone/assets/brand/
node scripts/pages.mjs    # milestone/home.html
node scripts/sheets.mjs   # milestone/brand.html + states.html
node scripts/render.mjs poster|ascii|story|film|pages|all   # needs Playwright Chromium + ffmpeg + ImageMagick
```

`renders/` holds raw PNG output and is git-ignored. The images the pages actually use are WebP copies under `milestone/assets/img/`.

### Review URL parameters (THE SIGNAL)

`?mode=solid|wire|ascii` · `?t=<s>` renders one deterministic still frame · `?p=<0..1>` scroll progress (with `?t`) · `?rm=1` forces reduced motion · `?q=low` forces low quality · `?nogl=1` forces the poster fallback.

## Source map

| Path | |
|---|---|
| `src/signal/geometry.ts` | The sculpture: a (2,3) torus-knot path, a stadium profile, a frame twisted three half-turns, three arc meshes, a slanted gap with machined caps, the vermilion inlay, wire rails and rings |
| `src/signal/scene.ts` | Renderer, materials, generated softbox environment (PMREM), choreography, input, mode sweep, scroll transition, pause/visibility/context-loss handling |
| `src/signal/ascii.ts` | Real-time ASCII pass: offscreen render target → luminance → glyph atlas, with vermilion preserved |
| `src/signal/mount.ts` | Progressive enhancement: poster first, then lazy boot (IntersectionObserver + idle), WebGL2 check, fallback |
| `scripts/hand.mjs` | Handwritten notes from Hershey single-stroke glyph data (MIT `hersheytext`) with seeded wobble |

## Decisions worth knowing

- **Three type families:** Bricolage Grotesque (display), Geist (body), IBM Plex Mono (labels). Noto Sans Mongolian is used only for Mongolian content glyphs. Space Grotesk is installed only to show the rejected comparison on the brand sheet. All are OFL and self-hosted.
- **Muted text moved from `#89898D` to `#8F8F94`** for margin: 6.11:1 on the canvas, 5.33:1 on surface-2.
- **The idle turn is 36 s per revolution**, not the handoff's 8–12 s. This is flagged as an owner question on the board.
- **The film loops:** its last frame fades to the canvas colour, matching the first pixel for pixel.

## Limitations

- **No Blender in this environment.** The geometry is procedural three.js, which the handoff explicitly allows. There is no .blend or GLB file.
- **All renders and frame rates come from SwiftShader (CPU):** about 21 fps high, 28–30 fps low. That is a floor, not a device measurement.
- **Tested in Chromium only.** Safari (especially iOS) and Firefox are still to do.
- **The bundle is 568 kB minified (143 kB gzip)** because three.js is not tree-shaken in this design build. The production port should import only what the scene uses.
- **Not designed yet:** Proof, Story, Lab, Contact and the project detail pages. They come after approval.

See `docs/` for the Gate 0 audit, the evidence inventory and the asset manifest.
