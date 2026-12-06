/**
 * THE RABBIT HOLE — the Lab. Five experiments, each with its concept, the maths
 * actually implemented, an honest fidelity label and a link to its source.
 */
import { REPO, SOURCE_REF } from '@/lib/source';

const SRC = `${REPO}/blob/${SOURCE_REF}`;

export type LabExperiment = {
  slug: 'ascii' | 'attractors' | 'black-hole' | 'inference' | 'geometry';
  depth: string;
  title: string;
  line: string;
  /** What kind of thing this is, said plainly. */
  fidelity: string;
  fidelityTone: 'exact' | 'approx' | 'illustrative';
  tech: string;
  poster: { src: string; width: number; height: number; alt: string };
  controls: string[];
  keys: [string, string][];
  concept: string[];
  maths: { label: string; tex: string }[];
  honesty: string[];
  docs: { label: string; href: string }[];
  source: { label: string; href: string }[];
  note: string;
};

export const lab: LabExperiment[] = [
  {
    slug: 'ascii',
    depth: '01',
    title: 'ASCII Studio',
    line: 'A 3D renderer whose pixels are letters.',
    fidelity: 'Real renderer — every glyph is sampled from a rendered frame',
    fidelityTone: 'exact',
    tech: 'three.js · offscreen render target · Canvas 2D glyph atlas',
    poster: { src: '/lab/ascii.webp', width: 1200, height: 900, alt: 'A torus knot drawn entirely in monospace characters: dense @ and # glyphs on the lit side fading to dots in shadow.' },
    controls: ['Shape: torus knot, the Signal ribbon, icosahedron, gyroid', 'Mapping: luminance or depth', 'Glyph ramp', 'Cell size', 'Exposure and gamma', 'Vermilion rim light', 'Copy the frame as plain text'],
    keys: [['Drag / ← → ↑ ↓', 'rotate'], ['Pinch / + −', 'zoom'], ['Space', 'pause / play'], ['C', 'copy frame']],
    concept: [
      'The scene is rendered into a tiny offscreen target with exactly one texel per character cell, using the real aspect ratio of a monospace glyph. Each texel is read back, converted to perceptual luminance and used to pick a character from a ramp ordered by ink coverage — sparse glyphs for shadow, dense ones for light.',
      'Depth mode swaps every material for a shader that writes linear camera depth instead of shading, so near surfaces become dense glyphs and far ones fade out. The alpha channel is the silhouette, so the background stays empty instead of filling with spaces-that-are-dots.',
      'Nothing is random: a still frame produces the same text every time, which is why it can be copied out as plain text.',
    ],
    maths: [
      { label: 'sRGB → linear', tex: 'c_lin = c ≤ 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055)^2.4' },
      { label: 'Luminance (Rec. 709)', tex: 'L = 0.2126 R + 0.7152 G + 0.0722 B' },
      { label: 'Tone curve', tex: 'v = (1 − e^(−2.2 · k · L))^γ · α' },
      { label: 'Glyph index', tex: 'i = clamp(1 + ⌊v · (n − 1)⌋, 1, n − 1)' },
      { label: 'Depth mode', tex: 'v = 1 − smoothstep(z_near, z_far, −z_view)' },
    ],
    honesty: ['Glyph density is approximated by the ramp order, not measured per font.', 'The block and dense ramps fall back to a system font where IBM Plex Mono lacks the glyph.'],
    docs: [{ label: 'ASCII pass (shared with the Signal)', href: `${SRC}/lib/gl/ascii.ts` }],
    source: [
      { label: 'lib/lab/ascii-engine.ts', href: `${SRC}/lib/lab/ascii-engine.ts` },
      { label: 'components/lab/AsciiStudio.tsx', href: `${SRC}/components/lab/AsciiStudio.tsx` },
    ],
    note: 'copy a frame. paste it anywhere.',
  },
  {
    slug: 'attractors',
    depth: '02',
    title: 'Strange Attractors',
    line: 'Thousands of particles obeying three lines of maths.',
    fidelity: 'Numerical integration (RK4) of the published equations',
    fidelityTone: 'exact',
    tech: 'three.js Points · RK4 on the CPU · half-float trail buffer',
    poster: { src: '/lab/attractors.webp', width: 1200, height: 900, alt: 'The Lorenz attractor as a cloud of glowing particles tracing its two butterfly-wing lobes, bone-white with vermilion where particles move fastest.' },
    controls: ['System: Lorenz, Aizawa, Thomas', 'Parameters of each system', 'Start: on the attractor, or all in one tiny cube', 'Particle count', 'Time scale', 'Trail persistence', 'Re-seed'],
    keys: [['Drag / ← → ↑ ↓', 'orbit'], ['Pinch / + −', 'zoom'], ['Space', 'pause / play'], ['R', 're-seed']],
    concept: [
      'A strange attractor is the shape a chaotic system settles onto. By default the particles start spread along one long trajectory, so the shape is there at once and you watch it flow. Switch Start to “Tiny cube” and every particle begins within a hair of the others: the equations pull them apart exponentially fast, yet none leaves the attractor — so the cloud draws a shape no single trajectory can predict.',
      'Every frame, each particle is advanced with fourth-order Runge–Kutta. Colour encodes speed: bone at rest, vermilion where the flow is fastest. Trails are a decaying half-float buffer, not stored history.',
    ],
    maths: [
      { label: 'Lorenz (1963)', tex: 'ẋ = σ(y − x),  ẏ = x(ρ − z) − y,  ż = xy − βz' },
      { label: 'Aizawa', tex: 'ẋ = (z − b)x − dy,  ẏ = dx + (z − b)y,  ż = c + az − z³/3 − (x² + y²)(1 + ez) + f z x³' },
      { label: 'Thomas (cyclically symmetric)', tex: 'ẋ = sin y − bx,  ẏ = sin z − by,  ż = sin x − bz' },
      { label: 'RK4 step', tex: 'x_{n+1} = x_n + h/6 · (k₁ + 2k₂ + 2k₃ + k₄)' },
    ],
    honesty: ['Floating-point chaos: two browsers will diverge after a few seconds, as they should.', 'Particles that escape to infinity under extreme parameters are re-seeded.'],
    docs: [{ label: 'Lorenz, “Deterministic Nonperiodic Flow” (1963)', href: 'https://doi.org/10.1175/1520-0469(1963)020%3C0130:DNF%3E2.0.CO;2' }],
    source: [
      { label: 'lib/lab/attractors.ts', href: `${SRC}/lib/lab/attractors.ts` },
      { label: 'lib/lab/attractor-engine.ts', href: `${SRC}/lib/lab/attractor-engine.ts` },
    ],
    note: 'deterministic. unpredictable. both.',
  },
  {
    slug: 'black-hole',
    depth: '03',
    title: 'Black Hole',
    line: 'Bending light around a Schwarzschild black hole, per pixel.',
    fidelity: 'Artistic approximation — gravitational lensing of light paths only; no Doppler beaming, gravitational redshift or disk physics',
    fidelityTone: 'approx',
    tech: 'Fragment shader · photon geodesics · procedural disk and sky',
    poster: { src: '/lab/black-hole.webp', width: 1200, height: 900, alt: 'A black disc ringed by a thin bright photon ring; the accretion disk wraps over the top and under the bottom of the hole because its light is bent.' },
    controls: ['Inclination', 'Mass (Schwarzschild radius)', 'Accretion disk on / off', 'Sky: stars or coordinate grid', 'Step quality'],
    keys: [['Drag / ← → ↑ ↓', 'orbit and tilt'], ['Pinch / + −', 'zoom'], ['Space', 'pause / play']],
    concept: [
      'Each pixel fires a light ray from the camera. In the plane of its motion, a photon near a non-rotating mass follows the orbit equation below, where u = 1/r. Written in Cartesian form it becomes a simple acceleration that the shader integrates step by step.',
      'If the ray falls inside the event horizon the pixel is black. If it crosses the disk plane between the innermost stable orbit (3 rₛ) and the outer edge, it picks up disk colour — more than once if it loops around, which is what draws the thin secondary images and the photon ring. Otherwise it escapes and samples the sky in its final, bent direction.',
    ],
    maths: [
      { label: 'Photon orbit (Schwarzschild, G = c = 1)', tex: 'd²u/dφ² + u = 3Mu²' },
      { label: 'Cartesian form used in the shader', tex: 'r̈ = −(3/2) · rₛ · h² · r / |r|⁵,  h = |r × ṙ|,  rₛ = 2M' },
      { label: 'Horizon / photon sphere / ISCO', tex: 'r = rₛ,  r = 1.5 rₛ,  r = 3 rₛ' },
    ],
    honesty: [
      'Light paths only: there is no relativistic Doppler beaming (the approaching side of a real disk is far brighter), no gravitational redshift and no time delay.',
      'The disk is a procedural texture, not a fluid or radiative-transfer simulation.',
      'Semi-implicit Euler integration with a few hundred steps per pixel — accurate enough to show the photon ring, not a research-grade ray tracer.',
      'Resolution is adaptive: the renderer lowers the pixel count to hold the frame rate and shows the current resolution and step count on the stage. While you drag, it also uses fewer, larger steps; when the camera and disk are still it redraws once at the full step quality. Adaptation changes sharpness and step accuracy, never the equations.',
    ],
    docs: [
      { label: 'Riccardo Antonelli — the Cartesian trick, explained', href: 'https://rantonels.github.io/starless/' },
      { label: 'Luminet, “Image of a spherical black hole with thin accretion disk” (1979)', href: 'https://ui.adsabs.harvard.edu/abs/1979A%26A....75..228L' },
    ],
    source: [{ label: 'lib/lab/blackhole-engine.ts', href: `${SRC}/lib/lab/blackhole-engine.ts` }],
    note: 'no doppler. we said so.',
  },
  {
    slug: 'inference',
    depth: '04',
    title: 'Lighter Inference',
    line: 'Where the milliseconds and the money go in an LLM request.',
    fidelity: 'Illustrative model with made-up numbers — not ZEVQORA measurements',
    fidelityTone: 'illustrative',
    tech: 'SVG · expected-value model · no WebGL',
    poster: { src: '/lab/inference.webp', width: 1200, height: 900, alt: 'A request pipeline diagram: tokenise, router, cache, rule, small model, large model and verifier, with request dots flowing through and bars comparing latency, cost and quality against a baseline.' },
    controls: ['Prompt cache', 'Deterministic rule for a known intent', 'Small-model routing with verification', 'Batching', 'Traffic mix: cache hit rate, known-intent share'],
    keys: [['Tab', 'move between switches'], ['Space', 'toggle']],
    concept: [
      'Most LLM applications send every request down the most expensive path. The usual optimisations each take a slice of traffic onto a cheaper path: a cache answers repeats, a deterministic rule answers a known intent, a small model answers the easy cases and a verifier escalates the ones it gets wrong, and batching trades a little queueing delay for cheaper tokens.',
      'The model is just expected values: each path has a latency, cost and quality, and traffic is split between paths by the probabilities you set. It shows the shape of the trade-off — and why every change needs to be measured on real traffic before anyone claims a saving.',
    ],
    maths: [
      { label: 'Expected latency', tex: 'E[L] = Σᵢ pᵢ · Lᵢ' },
      { label: 'Expected cost', tex: 'E[C] = Σᵢ pᵢ · Cᵢ' },
      { label: 'Expected quality', tex: 'E[Q] = Σᵢ pᵢ · Qᵢ' },
      { label: 'Small model with verifier', tex: 'L = L_s + L_v + e · L_large,  C = C_s + C_v + e · C_large' },
    ],
    honesty: [
      'Every number on this page is invented for illustration. They are not benchmarks, not ZEVQORA results and not any vendor’s pricing.',
      'Real systems have tail latency, correlated cache misses and quality that depends on the task — an average hides all of that.',
    ],
    docs: [{ label: 'ZEVQORA — how it should work', href: '/work/zevqora' }],
    source: [
      { label: 'lib/lab/inference-model.ts', href: `${SRC}/lib/lab/inference-model.ts` },
      { label: 'components/lab/InferenceViz.tsx', href: `${SRC}/components/lab/InferenceViz.tsx` },
    ],
    note: 'made-up numbers. real shape.',
  },
  {
    slug: 'geometry',
    depth: '05',
    title: 'Delaunay & Voronoi',
    line: 'Drop points. Watch space organise itself.',
    fidelity: 'Exact algorithms (floating point)',
    fidelityTone: 'exact',
    tech: 'Canvas 2D · Bowyer–Watson · half-plane Voronoi · monotone chain',
    poster: { src: '/lab/geometry.webp', width: 1200, height: 900, alt: 'Scattered points joined by a Delaunay triangulation in thin bone lines, with Voronoi cells drawn around each point and the convex hull outlined in vermilion.' },
    controls: ['Click or tap to add, drag to move', 'Layers: points, Delaunay, Voronoi, hull, empty circle', 'Random, clear, Lloyd relaxation'],
    keys: [['← → ↑ ↓', 'move the cursor (Shift = faster)'], ['Enter', 'add a point'], ['Delete', 'remove the nearest point'], ['L', 'relax once']],
    concept: [
      'A Delaunay triangulation connects points so that no point lies inside any triangle’s circumcircle — hover a triangle to see its empty circle. Bowyer–Watson builds it incrementally: insert a point, delete every triangle whose circumcircle contains it, and re-triangulate the hole.',
      'The Voronoi diagram is its dual: each cell is the region closer to one point than to any other. Here each cell is computed exactly by clipping the canvas rectangle with the perpendicular bisector to each Delaunay neighbour. Lloyd relaxation moves every point to its cell’s centroid, which is how stippling and mesh generators even out a distribution.',
    ],
    maths: [
      { label: 'Empty-circle test', tex: 'det[[aₓ−dₓ, a_y−d_y, (aₓ−dₓ)² + (a_y−d_y)²], [b…], [c…]] > 0  ⇔  d inside ⊙abc' },
      { label: 'Euler (planar triangulation)', tex: 'T = 2n − h − 2' },
      { label: 'Convex hull (Andrew)', tex: 'sort by x; keep turns with cross(o, a, b) > 0 — O(n log n)' },
      { label: 'Lloyd step', tex: 'pᵢ ← centroid(Vᵢ)' },
    ],
    honesty: ['Bowyer–Watson here is the simple O(n²) version, capped at 400 points.', 'Exactly co-circular points can produce either of two valid triangulations.'],
    docs: [{ label: 'de Berg et al., Computational Geometry, ch. 7 and 9', href: 'https://link.springer.com/book/10.1007/978-3-540-77974-2' }],
    source: [
      { label: 'lib/lab/geometry.ts', href: `${SRC}/lib/lab/geometry.ts` },
      { label: 'components/lab/GeometryPlayground.tsx', href: `${SRC}/components/lab/GeometryPlayground.tsx` },
    ],
    note: 'no point inside any circle. check.',
  },
];

export const getLab = (slug: string) => lab.find((e) => e.slug === slug);
