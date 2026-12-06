/**
 * Project content. Every claim here comes from the project's own public repository
 * (README, docs, LICENSE) checked on 2026-12-05, or from the owner's handoff notes.
 *
 * Verification vocabulary used across the site:
 *   verified  — stated in a public source we can link (repo file, paper, public page)
 *   owner     — reported by the owner / team docs, not independently confirmed
 *   confirm   — needs owner confirmation before it may be stated as fact
 *
 * Never add savings, users, awards or roles that are not in a source.
 */

export type Verify = 'verified' | 'owner' | 'confirm';

export type Media = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  /** e.g. "Screenshot from the repo's docs/screenshots" */
  credit?: string;
  kind?: 'screenshot' | 'figure' | 'logo' | 'mascot' | 'concept';
  phone?: boolean;
  /** Optional responsive variants of the same image, e.g. '/a-800.webp 800w, /a-1440.webp 1440w'. */
  srcSet?: string;
};

export type ArchStep = { label: string; detail?: string; planned?: boolean };

export type Project = {
  slug: string;
  name: string;
  /** Original project identity only. Undefined = no approved mark; render the name in type. */
  logo?: Media & { tone?: 'dark' | 'light' };
  year: number;
  kind: 'Company' | 'Research' | 'Team project' | 'Prototype' | 'Hackathon build' | 'Community';
  status: string;
  line: string;
  summary: string;
  domains: ('AI' | 'Security' | 'Research' | 'Hardware' | 'Creative' | 'Web' | 'Community')[];
  stack: string[];
  /** note: short qualifier shown with a non-verified status, e.g. "contribution to confirm". */
  role: { text: string; status: Verify; note?: string };
  team?: string;
  credits?: string[];
  event?: string;
  licence?: string;
  links: { label: string; href: string; kind: 'source' | 'demo' | 'paper' | 'doc' }[];
  hero?: Media;
  gallery?: Media[];
  /** Inline diagram file in content/diagrams (white-on-black schematic derived from the source). */
  diagram?: string;
  problem: string[];
  architecture: ArchStep[];
  decisions: { title: string; body: string }[];
  contribution: { text: string; status: Verify }[];
  evidence: { label: string; value: string; source?: string }[];
  limitations: string[];
  ai?: string;
  /** Things the owner must review before this page is final. Rendered as marginal notes. */
  ownerReview?: string[];
  /** Position in the curated Work sequence (lower first). Undefined = archive only. */
  featured?: number;
  /** Project's own accent, used only inside its media frames. */
  accent?: string;
  commit?: string;
  updated: string;
};

const gh = (repo: string) => `https://github.com/BeBecpp/${repo}`;

export const projects: Project[] = [
  {
    slug: 'zevqora',
    name: 'ZEVQORA',
    year: 2026,
    kind: 'Company',
    status: 'In development',
    line: 'Make AI lighter.',
    summary:
      'An optimisation engineer for LLM applications. ZEVQORA finds the expensive paths in an AI product, tries deterministic or cheaper alternatives, replays representative traffic to measure the trade-offs, and leaves every change for a human to approve.',
    domains: ['AI'],
    stack: ['LLM tracing', 'Replay evaluation', 'Human review'],
    role: { text: 'Co-founder & CEO', status: 'owner' },
    links: [
      { label: 'Website', href: 'https://zevqora.vercel.app/', kind: 'demo' },
      { label: 'GitHub', href: 'https://github.com/ZEVQORA', kind: 'source' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/company/zevqora/', kind: 'doc' },
      { label: 'YouTube', href: 'https://www.youtube.com/@ZEVQORA', kind: 'doc' },
    ],
    diagram: 'zevqora-flow',
    problem: [
      'Many AI products send every step of every request through a large model, even when part of the work is deterministic, repetitive or cheap to do another way.',
      'Swapping a model call for something lighter is easy to propose and hard to trust: quality, latency and cost all move at once, and a silent regression costs more than the savings.',
    ],
    architecture: [
      { label: 'Trace', detail: 'Observe where an application spends model calls and time.' },
      { label: 'Find', detail: 'Rank the expensive execution paths.' },
      { label: 'Propose', detail: 'Generate a lighter candidate: a deterministic rule, a cache, a smaller model.' },
      { label: 'Replay', detail: 'Run representative traffic through both paths; compare quality, latency, cost.' },
      { label: 'Approve', detail: 'A human accepts or rejects the change. Nothing ships silently.' },
    ],
    decisions: [
      { title: 'Humans stay in the loop', body: 'The product proposes and measures. It does not apply changes on its own.' },
      { title: 'Replay before claims', body: 'No savings figure is published until a replay harness has produced it on real traffic.' },
    ],
    contribution: [{ text: 'Co-founder & CEO: leading the company and shaping its technical direction.', status: 'owner' }],
    evidence: [{ label: 'Status', value: 'In development. No public product, customers or measured savings yet.' }],
    limitations: [
      'No official logo has been supplied for this page yet.',
      'The diagram is a concept of how the product should work, not a screenshot of product UI.',
    ],
    ownerReview: ['Start date', 'Official logo', 'Co-founder credits'],
    featured: 0,
    updated: '2026-12-05',
  },
  {
    slug: 'parallax-x',
    name: 'PARALLAX X',
    logo: { src: '/projects/parallax-x-wordmark.svg', alt: 'PARALLAX X', width: 180, height: 31, kind: 'logo', tone: 'dark' },
    year: 2026,
    kind: 'Team project',
    status: 'Shipped for NASA Space Apps 2026',
    line: 'Find the right Earth experiment for Mars.',
    summary:
      'An evidence-first Mars–Earth analog explorer for the wind-carved yardangs of the Medusae Fossae Formation. It turns terrain measurements into transparent field-test questions. Its own pre-registered validation failed, and the app says so on screen instead of hiding it.',
    domains: ['Research', 'Web'],
    stack: ['Next.js', 'TypeScript', 'Three.js', 'Python', 'rasterio', 'NumPy / SciPy', 'Vitest', 'pytest'],
    role: { text: 'Team member and repository owner', status: 'confirm', note: 'contribution to confirm' },
    team: 'PARALLAX X team',
    credits: ['Concept films: Khuslen (V01D-404)'],
    event: 'NASA Space Apps Challenge 2026 · Ulaanbaatar',
    licence: 'MIT (data, rover, films and fonts keep their own terms)',
    links: [
      { label: 'Live app', href: 'https://parallax-x-lyart.vercel.app', kind: 'demo' },
      { label: 'Source', href: gh('PARALLAX-X'), kind: 'source' },
      { label: 'Limitations', href: `${gh('PARALLAX-X')}/blob/main/docs/LIMITATIONS.md`, kind: 'doc' },
    ],
    hero: {
      src: '/projects/parallax-x-explore-1440.webp',
      srcSet: '/projects/parallax-x-explore-800.webp 800w, /projects/parallax-x-explore-1440.webp 1440w',
      width: 1440,
      height: 900,
      alt: 'PARALLAX X explorer: MOLA shaded relief of the Medusae Fossae region with a location selector, rover preview and a banner reporting that the pre-registered validation failed.',
      credit: 'Screenshot from the repository (docs/screenshots)',
      kind: 'screenshot',
    },
    gallery: [
      { src: '/projects/parallax-x-compare.webp', width: 1600, height: 900, alt: 'Compare view: Mars and Earth terrain windows side by side with feature distributions.', caption: 'Compare — Mars window vs Earth candidates', kind: 'screenshot' },
      { src: '/projects/parallax-x-falsification.webp', width: 1600, height: 900, alt: 'Evidence view stating the pre-registered validation result: FAIL, with percentile ranks for each yardang field.', caption: 'Evidence — the failed pre-registered test, shown on screen', kind: 'screenshot' },
      { src: '/projects/parallax-x-expedition.webp', width: 1600, height: 900, alt: 'Expedition Lab: a wheel-mobility field protocol for a proposed rover test.', caption: 'Expedition Lab — field-test protocol', kind: 'screenshot' },
      { src: '/projects/parallax-x-explore-mobile.webp', width: 390, height: 844, alt: 'PARALLAX X explorer on a phone.', caption: 'Mobile, 390 × 844', kind: 'screenshot', phone: true },
    ],
    problem: [
      'Which places on Earth resemble the Medusae Fossae yardangs on Mars, what supports or breaks the resemblance, and what would a rover field test need to measure?',
      'Analog claims are easy to make by eye. The team wanted a method that could fail, and a rule for failure written down before any Mars–Earth distance was computed.',
    ],
    architecture: [
      { label: 'DEM tiles', detail: 'NoData masking, reprojection to 30 m, identical smoothing.' },
      { label: '5 terrain features', detail: 'Relief, slope at 180 m and 600 m, TPI, ridge elongation.' },
      { label: 'ECDF normalisation' },
      { label: 'Wasserstein-1 distance', detail: 'Per feature, against the Mars reference window.' },
      { label: 'Null distribution', detail: 'Percentiles among 1,915 null windows.' },
      { label: 'Static export', detail: 'JSON + binary terrain to a static Next.js + Three.js site.' },
    ],
    decisions: [
      { title: 'Pre-registered pass/fail rule', body: 'The validation rule was committed before any Mars–Earth distance was computed, so the result could not be tuned after the fact.' },
      { title: '“Not measured” is never zero', body: 'Unknown values are labelled as unknown in the UI instead of being silently filled.' },
      { title: 'No model was trained', body: 'The “research analyst” is rule-based templates, not an AI model, and the deployed site makes no AI or LLM API calls.' },
    ],
    contribution: [
      { text: 'Repository owner for the team submission.', status: 'verified' },
      { text: 'Which parts of the pipeline and app Nero built personally.', status: 'confirm' },
    ],
    evidence: [
      { label: 'Pre-registered validation', value: 'FAIL — 0 of 3 yardang fields reached the 90th percentile (Lut 64.6, Qaidam 17.4, Puna 85.7).', source: 'README' },
      { label: 'Fingerprint vs slope-only', value: '55.9 vs 63.0', source: 'README' },
      { label: 'Tests', value: '6 Vitest files + 4 pytest files', source: 'tests/, science/tests/' },
      { label: 'Judging outcome', value: 'None stated in the repository.' },
    ],
    limitations: [
      'Geometry is not geology; 30 m scale; not a global search.',
      'The rover is a visualisation, not a physical simulation.',
      'No field test has been performed and there was no human expert review.',
      'Gobi candidates G-1…G-5 are exploratory, not confirmed analogs.',
      'Not affiliated with or endorsed by NASA.',
    ],
    ai: 'The README states that Claude Code generated most of the code, pipeline, tests and documentation under the team’s direction; ChatGPT had a smaller role.',
    ownerReview: ['Personal contribution', 'Team member list and consent'],
    featured: 1,
    accent: '#d9764a',
    commit: '6560045',
    updated: '2026-11-14',
  },
  {
    slug: 'glyphproof-mn',
    name: 'GlyphProof-MN',
    year: 2026,
    kind: 'Research',
    status: 'Research prototype',
    line: 'Can a rendering claim carry its own proof?',
    summary:
      'A formal-methods prototype for contextual equivalence in Traditional Mongolian shaping. A finite-context symbolic model emits a certificate or a counterexample, and a real HarfBuzz renderer acts as the observational oracle.',
    domains: ['Research'],
    stack: ['Python', 'HarfBuzz (ctypes)', 'matplotlib', 'LaTeX', 'GitHub Actions'],
    role: { text: 'Author', status: 'verified' },
    licence: 'MIT',
    links: [
      { label: 'Paper (PDF)', href: '/proof/glyphproof-paper/GlyphProof-MN.pdf', kind: 'paper' },
      { label: 'Source', href: gh('GlyphProof-mn'), kind: 'source' },
      { label: 'Reproducibility', href: `${gh('GlyphProof-mn')}/blob/main/docs/reproducibility.md`, kind: 'doc' },
      { label: 'Research scope', href: `${gh('GlyphProof-mn')}/blob/main/docs/research_scope.md`, kind: 'doc' },
    ],
    gallery: [
      { src: '/projects/glyphproof-selector-equivalence.webp', width: 1188, height: 684, alt: 'Bar chart: base letters where a free variation selector collapses to the plain base — FVS1 17, FVS2 27, FVS3 32, FVS4 0.', caption: 'Selector-to-plain equivalence by FVS', kind: 'figure', credit: 'results/figures, generated by the repository' },
      { src: '/projects/glyphproof-collision-classes.webp', width: 1188, height: 684, alt: 'Histogram of collision class sizes from the renderer search: most classes are singletons; 32 classes have two to four members.', caption: 'Collision class sizes', kind: 'figure', credit: 'results/figures, generated by the repository' },
    ],
    problem: [
      'When can two different Unicode sequences be certified as contextually equivalent under a stated shaping model, and when can a real renderer provide a minimal observational counterexample?',
      'Traditional Mongolian is a stress case: letters change shape by position, and free variation selectors and joiners add further context.',
    ],
    architecture: [
      { label: 'GP-Core model', detail: 'U+1820–U+1842, positional forms, FVS1–4, ZWJ/ZWNJ/NNBSP/MVS.' },
      { label: '4 boundary contexts', detail: 'Two join bits → L0R0, L1R0, L0R1, L1R1.' },
      { label: 'Certificate / counterexample', detail: 'JSON with every trace and a SHA-256 digest.' },
      { label: 'Verifier', detail: 'Recomputes the semantics instead of trusting the certificate.' },
      { label: 'Renderer oracle', detail: 'HarfBuzz via ctypes → glyph signatures → collision classes.' },
    ],
    decisions: [
      { title: 'Make the check finite', body: 'Two join bits give exactly four external contexts, so “equivalent in every context” becomes an exhaustive check rather than a hope.' },
      { title: 'Verify by recomputation', body: 'A certificate is evidence, not authority: the verifier re-derives every trace.' },
      { title: 'Report, don’t accuse', body: 'An FVS4 / .notdef result is recorded as a legacy environment mismatch, not as an upstream HarfBuzz or Noto bug.' },
    ],
    contribution: [{ text: 'Model, certificates, renderer experiment and paper.', status: 'verified' }],
    evidence: [
      { label: 'Renderer run', value: '1,400 candidates × 4 contexts = 5,600 shaping runs', source: 'README, results/renderer_equivalence.json' },
      { label: 'Classes', value: '1,324 boundary-signature classes; 32 non-trivial collision classes (108 strings, max size 4, 0 cross-base)', source: 'README' },
      { label: 'Environment', value: 'HarfBuzz 10.2.0 + system Noto Sans Mongolian', source: 'README' },
      { label: 'Tests', value: '9 / 9 (3 files)', source: 'make test' },
    ],
    limitations: [
      'GP-Core only — not a full UTN #57 implementation and not a conformance suite.',
      'Not peer-reviewed, and not a claim of world-first novelty.',
      'Results are tied to the recorded renderer and font versions.',
    ],
    featured: 2,
    commit: '4beb093',
    updated: '2026-08-11',
  },
  {
    slug: 'dolly',
    name: 'Dolly',
    year: 2026,
    kind: 'Hackathon build',
    status: 'Team build · AdventureX 2026',
    line: 'Directing with less friction.',
    summary:
      'A Windows-first, local-first production system for two cameras, a stereo microphone receiver, OBS Studio, local transcription and post-production handoff. Nothing is simulated: if a device or model is missing, the dependent action stays disabled.',
    domains: ['Hardware', 'AI'],
    stack: ['Python', 'FastAPI', 'SQLAlchemy', 'OpenCV', 'obs-websocket', 'faster-whisper', 'React', 'Vite', 'FFmpeg'],
    role: { text: 'Team member', status: 'confirm', note: 'contribution to confirm' },
    team: 'Dolly team (AdventureX 2026, Hangzhou)',
    event: 'AdventureX 2026 · Hangzhou',
    licence: 'Apache-2.0',
    links: [{ label: 'Source', href: gh('Dolly_adx26'), kind: 'source' }],
    diagram: 'dolly-gate',
    problem: [
      'Production tools often assume a device is ready. Dolly is built to know: devices are mapped by an operator, scene switches are confirmed by readback, and missing services keep dependent actions disabled.',
    ],
    architecture: [
      { label: 'Device mapping', detail: 'Windows PnP + operator-confirmed DirectShow mapping.' },
      { label: 'FrameBroker', detail: 'Latest-frame broker with optional person / quality analysis.' },
      { label: 'Audio', detail: '48 kHz stereo VAD from the mic receiver.' },
      { label: 'Director', detail: 'Deterministic active-speaker rules; no cloud model live.' },
      { label: 'OBS', detail: 'Scene request + readback.' },
      { label: 'Session receipt', detail: 'Immutable copy with SHA-256 receipt.' },
      { label: 'Post', detail: 'Approval-gated KinoCut render + FFprobe quality receipt.' },
    ],
    decisions: [
      { title: 'No simulated production profile', body: 'When hardware or credentials are absent, the system reports a degraded state instead of pretending.' },
      { title: 'Honest naming', body: 'OBS cropping is called “Digital Reframe”, never “physical PTZ”.' },
      { title: 'Deterministic live director', body: 'Live switching uses rules, not a cloud model; an optional model is budgeted and off the critical path.' },
    ],
    contribution: [
      { text: 'Listed as owner of the real two-camera / Mic Pro / OBS / PTZ / KinoCut smoke checklist in the implementation plan (unchecked).', status: 'verified' },
      { text: 'Which modules Nero built.', status: 'confirm' },
    ],
    evidence: [
      { label: 'Backend tests', value: '“pytest -q: 67 passed”', source: 'docs/VERIFICATION.md' },
      { label: 'Not passed', value: 'OBS auth, Mic Pro capture, Whisper, end-to-end recording → edit', source: 'docs/VERIFICATION.md' },
      { label: 'Capability matrix', value: 'Hardware PTZ unavailable; several items degraded', source: 'docs/CAPABILITY_MATRIX.md' },
    ],
    limitations: ['Publishing and DaVinci Resolve are unavailable in V1.', 'No independent hardware validation in this portfolio.', 'Team project — the visible repository history is not Nero’s.'],
    ownerReview: ['Personal contribution', 'Team credits', 'Event result (owner-reported 5th place needs an official source)', 'Approved logo'],
    featured: 3,
    commit: '24448ef',
    updated: '2026-07-24',
  },
  {
    slug: 'durem-ai',
    name: 'DUREM AI',
    logo: { src: '/projects/durem-ai-mascot.svg', alt: 'Дүрмээ, DUREM AI’s mascot: a tan dog in a jacket and blue tie with an approval badge.', width: 240, height: 240, kind: 'mascot', tone: 'dark' },
    year: 2026,
    kind: 'Prototype',
    status: 'Release candidate 2.2.0-rc1',
    line: 'Knowledge with boundaries.',
    summary:
      'A local-first, company-aware assistant. General questions go to a local model; policy questions take a stricter path of rules, retrieval, access control, effective dates and source checks. The demo uses synthetic policies only.',
    domains: ['AI', 'Security'],
    stack: ['Python', 'FastAPI', 'SQLite', 'Qwen3-8B (GGUF)', 'Qwen3-Embedding', 'Lemonade runtime', 'Docker'],
    role: { text: 'Builder', status: 'owner' },
    links: [{ label: 'Source', href: gh('Durem_AI'), kind: 'source' }],
    diagram: 'durem-routing',
    problem: [
      'Company chatbots send every message to an LLM, which may hallucinate a policy, misapply an approval limit, quote an outdated document or leak a restricted one.',
      'DUREM separates conversational intelligence from company authority.',
    ],
    architecture: [
      { label: 'Hybrid router' },
      { label: 'General chat', detail: 'History + personal memory + local Qwen.' },
      { label: 'Policy engine', detail: 'Deterministic rules + RAG.' },
      { label: 'ACL filter', detail: 'Restricted documents never enter the context.' },
      { label: 'Effective-date filter' },
      { label: 'Source validation', detail: 'NOT_FOUND when no trusted source exists.' },
      { label: 'Desktop & mobile clients', planned: true },
    ],
    decisions: [
      { title: 'Numbers are not the model’s job', body: 'Numeric thresholds are evaluated in Python, not by the LLM.' },
      { title: 'Access control before generation', body: 'A restricted document is filtered out before the prompt is built, not redacted after.' },
      { title: 'Only ambiguous prompts hit a classifier', body: 'Clear cases are routed deterministically.' },
    ],
    contribution: [{ text: 'Design and implementation of the prototype.', status: 'owner' }],
    evidence: [
      { label: 'Tests', value: '32 passed (5 files)', source: 'BUILD-REPORT.md' },
      { label: 'Tokens', value: 'API tokens stored as SHA-256 hashes', source: 'BUILD-REPORT.md' },
    ],
    limitations: ['Desktop and mobile clients are roadmap only.', 'Runtime policy enforcement not independently verified.', 'Synthetic demo policies; no real company data.'],
    featured: 4,
    accent: '#3a6fd8',
    commit: '7536b80',
    updated: '2026-08-11',
  },
  {
    slug: 'huruink',
    name: 'HuruInk',
    logo: { src: '/projects/huruink-favicon.svg', alt: 'HuruInk icon', width: 64, height: 64, kind: 'logo', tone: 'dark' },
    year: 2026,
    kind: 'Prototype',
    status: 'Released v2.0.0',
    line: 'Draw in the air. Leave ink on the screen.',
    summary:
      'A privacy-friendly, browser-based gesture drawing studio. A webcam and MediaPipe hand landmarks drive drawing, erasing, pausing and undo, entirely in the browser — no account, no controller, no camera upload.',
    domains: ['Creative', 'AI', 'Web'],
    stack: ['React 19', 'TypeScript', 'MediaPipe Hand Landmarker', 'Canvas 2D', 'Vite', 'GitHub Pages'],
    role: { text: 'Builder', status: 'verified' },
    links: [
      { label: 'Live demo', href: 'https://bebecpp.github.io/HuruInk/', kind: 'demo' },
      { label: 'Source', href: gh('HuruInk'), kind: 'source' },
    ],
    problem: ['What if a webcam could understand what you want to create — without sending a single frame anywhere?'],
    architecture: [
      { label: 'Webcam frames' },
      { label: 'Hand landmarks', detail: 'MediaPipe Tasks Vision.' },
      { label: 'Quality check', detail: 'Confidence and hand-size gates.' },
      { label: 'Gesture classifier' },
      { label: 'Smoothing', detail: 'Min-distance filter + quadratic curves.' },
      { label: 'Canvas engine', detail: 'PNG export + local gallery.' },
    ],
    decisions: [
      { title: 'Hand-size-aware pinch', body: 'Thresholds scale with the detected hand so near and far hands behave the same.' },
      { title: 'Destructive gestures are slow on purpose', body: 'Clearing needs sustained frames and a cooldown.' },
      { title: 'Graceful fallbacks', body: 'GPU → CPU and local → CDN model loading, each with a specific failure message.' },
    ],
    contribution: [{ text: 'Built by Bayarbayasgalan Enkhtulga (Nero_404), per the README.', status: 'verified' }],
    evidence: [
      { label: 'Release', value: 'v2.0.0 (2026-06-06)', source: 'CHANGELOG.md' },
      { label: 'Checks', value: 'lint + build in CI; deployed to GitHub Pages' },
    ],
    limitations: ['Performance depends on browser, hardware and lighting.', 'An experimental creative interface, not an accessibility or safety device.'],
    ai: 'README: Codex/ChatGPT helped with planning, debugging, UI iteration and documentation; changes were reviewed, tested and integrated by the author.',
    ownerReview: ['A consented screen recording of the demo (none in the repository)'],
    featured: 5,
    commit: '60befd0',
    updated: '2026-07-18',
  },
  {
    slug: 'aura-guide',
    name: 'Aura Guide',
    logo: { src: '/projects/aura-guide-logo.webp', alt: 'Aura Guide logo', width: 1150, height: 1121, kind: 'logo', tone: 'light' },
    year: 2026,
    kind: 'Prototype',
    status: 'Hardware prototype',
    line: 'An extra awareness layer for the head and upper body.',
    summary:
      'A wearable prototype for visually impaired people: four ultrasonic sensors detect obstacles at head and upper-body height in four directions, and an Android app speaks warnings in Mongolian.',
    domains: ['Hardware', 'AI'],
    stack: ['Arduino Uno / ESP32', 'HC-SR04 ×4', 'HC-05 / BLE', 'Python', 'Kivy', 'pyjnius', 'Android TTS'],
    role: { text: 'Team member', status: 'confirm', note: 'role to confirm' },
    team: 'Aura Guide team',
    links: [{ label: 'Source', href: gh('Aura_Guide'), kind: 'source' }],
    gallery: [
      { src: '/projects/aura-guide-splash.webp', width: 720, height: 1280, alt: 'Aura Guide app splash screen.', caption: 'App splash (assets/splash.png)', kind: 'screenshot', phone: true },
    ],
    problem: [
      'A white cane can miss obstacles at head height, and assistive devices are often expensive or not localised for Mongolian speakers.',
    ],
    architecture: [
      { label: '4 × HC-SR04', detail: 'Front, left, right, back.' },
      { label: 'Microcontroller', detail: 'Arduino Uno or ESP32.' },
      { label: 'Bluetooth', detail: 'HC-05 Classic or ESP32 BLE; text protocol F:80,L:150,R:45,B:200.' },
      { label: 'Kivy app parser' },
      { label: 'Warning engine', detail: 'Nearest valid obstacle wins; 0–40 / 41–80 / 81–120 / 121+ cm bands.' },
      { label: 'Mongolian TTS → earphones' },
      { label: 'Vibration, GPS, camera', planned: true },
    ],
    decisions: [
      { title: 'Nearest obstacle wins', body: 'One clear warning beats four competing ones.' },
      { title: 'Ignore invalid readings', body: 'Zero and out-of-range values are dropped instead of triggering alarms.' },
      { title: 'One protocol, two radios', body: 'The same text protocol works over Classic Bluetooth and BLE.' },
    ],
    contribution: [{ text: 'Personal role in the team.', status: 'confirm' }],
    evidence: [{ label: 'In repository', value: 'Python/Kivy app; logo, splash and icon assets. No firmware source and no hardware photos.' }],
    limitations: [
      'Not a certified medical or safety device; it does not replace a white cane, guide dog or human assistance.',
      'Ultrasonic sensing fails on soft, angled or glass surfaces; stairs and holes are not reliable.',
      'Limited hardware testing and limited user testing.',
    ],
    ownerReview: ['Consented prototype photos', 'Team roles and names', 'Firmware source'],
    featured: 6,
    commit: '0f8ec4e',
    updated: '2026-05-22',
  },
  {
    slug: 'skillproof-ai',
    name: 'SkillProof AI',
    year: 2026,
    kind: 'Prototype',
    status: 'MVP',
    line: 'Your projects speak louder than your résumé.',
    summary:
      'A proof-of-skill engine that reads public GitHub projects and generates structured developer reports from real project evidence — README, structure, tests, deployment, activity — instead of self-claims.',
    domains: ['AI', 'Web'],
    stack: ['Python', 'FastAPI', 'Pydantic', 'SQLite', 'GitHub API', 'Vanilla JS', 'Render'],
    role: { text: 'AI + Product + Backend Lead', status: 'verified' },
    team: 'Two-person team',
    credits: ['Khuslen / FluxKnight — GitHub scanner, security logic, frontend, deployment'],
    links: [{ label: 'Source', href: gh('SkillProof_AI'), kind: 'source' }],
    problem: ['Young developers’ skills are hard to prove from a résumé alone. Public projects carry better evidence — if someone reads them carefully and fairly.'],
    architecture: [
      { label: 'FastAPI backend' },
      { label: 'GitHub analyzer + repo scanner' },
      { label: 'Rule-based score engine', detail: 'Explicit point table; weighted Builder Score.' },
      { label: 'Skill map' },
      { label: 'Report generator', detail: 'Optional AI; rule-based fallback works without any key.' },
      { label: 'SQLite history + Markdown export' },
      { label: 'React dashboard', planned: true },
    ],
    decisions: [
      { title: 'Works without a paid API', body: 'A rule-based fallback produces the full report when no model key is set.' },
      { title: 'Product ethics', body: 'It scores project evidence, never people — it will not say “this person cannot code”.' },
    ],
    contribution: [{ text: 'Backend API, scoring, fallback report, SQLite, docs, product story (README credits).', status: 'verified' }],
    evidence: [
      { label: 'Example score', value: 'The README’s “84/100” is illustrative sample output, not a measured result.' },
      { label: 'Tests', value: 'None in the repository yet.' },
    ],
    limitations: ['MVP: scores are project-evidence scores, not absolute skill scores.', 'The polished React dashboard is still in progress.'],
    ownerReview: ['Licence file (README says MIT; no LICENSE file)', 'Remove committed .venv and SQLite database'],
    featured: 7,
    commit: '98f0975',
    updated: '2026-05-28',
  },
  {
    slug: 'magnetic-coherent-states',
    name: 'Magnetic Coherent States',
    year: 2026,
    kind: 'Research',
    status: 'Exploratory · v0.2.0',
    line: 'A wave packet in a strong, uneven magnetic field.',
    summary:
      'A reproducible computational experiment exploring coherent-state dynamics under a two-dimensional magnetic Schrödinger flow, inspired by Boil & Vũ Ngọc’s work on long-time dynamics in strong magnetic fields.',
    domains: ['Research'],
    stack: ['Python', 'NumPy', 'SciPy (sparse expm_multiply)', 'matplotlib'],
    role: { text: 'Author', status: 'verified' },
    links: [{ label: 'Source', href: gh('magnetic-coherent-states-python'), kind: 'source' }],
    hero: {
      src: '/projects/mcs-density-strip.webp',
      width: 2400,
      height: 411,
      alt: 'Five density frames |ψ(x, y, t)|² from t = 0 to t = 8.75 at ħ = 0.16: a compact Gaussian packet at x ≈ −1.8 drifts right and spreads into curved, ring-like structures.',
      caption: 'Density from t = 0 to 8.75 (ħ = 0.16, 72 × 72 grid)',
      credit: 'Generated for this site with python run_demo.py at @f7a5470, default config',
      kind: 'figure',
    },
    gallery: [
      { src: '/projects/mcs-density-t438.webp', width: 1000, height: 858, alt: 'Density at t = 4.38: the packet has split into a bright lobe and fainter arcs.', caption: 'Frame t = 4.38', kind: 'figure', credit: 'run_demo.py @f7a5470' },
      { src: '/projects/mcs-center-trajectory.webp', width: 1000, height: 1000, alt: 'Centre-of-mass trajectory of the packet over the run.', caption: 'Centre-of-mass trajectory (finite-grid diagnostic)', kind: 'figure', credit: 'run_demo.py @f7a5470' },
    ],
    problem: [
      'Theory predicts that a coherent state in a strong magnetic field splits into components moving at quantised speeds. Reproducing that theorem is beyond a small project — but its objects can be built, evolved and looked at.',
    ],
    architecture: [
      { label: 'Field', detail: 'B(x, y) = 2 − cos x + y², vector potential A₁ = (2 − cos x)y + y³/3.' },
      { label: 'Gauge-covariant lattice', detail: 'Finite differences with Peierls link phases.' },
      { label: 'Sparse evolution', detail: 'scipy.sparse.linalg.expm_multiply — no dense exponentials.' },
      { label: 'Diagnostics', detail: 'Centre of mass, variance, participation ratio.' },
      { label: 'Plots, CSV, NPZ, summary' },
    ],
    decisions: [
      { title: 'Phase on the links', body: 'The magnetic phase lives on lattice links instead of expanding derivatives.' },
      { title: 'Say what it proves', body: 'The README has an explicit “what this proves and does not prove” section.' },
    ],
    contribution: [{ text: 'Author (pyproject.toml, CITATION.cff).', status: 'verified' }],
    evidence: [
      { label: 'Committed run', value: '72 × 72 grid, ħ = 0.16, t 0 → 8.75; centre x −1.80 → −0.37; participation ratio 1.22 → 3.19', source: 'outputs/research_summary.md' },
      { label: 'Reproduced', value: 'Re-ran the default config for this site on 2026-12-05; the diagnostics matched the committed summary to six decimals.', source: 'python run_demo.py @f7a5470' },
      { label: 'Tests', value: '4 (normalisation, curl of A, Hermiticity, mass preservation)' },
    ],
    limitations: ['Not an official implementation of the papers; it does not prove their theorems numerically.', 'Exploratory evidence, not a mathematical proof.'],
    ownerReview: ['Licence', 'Third-party PDFs in references/', 'Plots on this page were generated from the repository; confirm you are happy to publish them'],
    commit: 'f7a5470',
    updated: '2026-07-07',
  },
  {
    slug: 'breachpilot',
    name: 'BreachPilot',
    year: 2026,
    kind: 'Hackathon build',
    status: 'Hackathon submission',
    line: 'From Splunk alert to evidence-backed timeline.',
    summary:
      'A security triage agent for Splunk that turns security logs into an incident timeline, a risk score and an analyst response plan, with every SPL query visible for a human to check.',
    domains: ['Security'],
    stack: ['JavaScript', 'Node (Vercel)', 'Python', 'Splunk SPL / HEC', 'MCP'],
    role: { text: 'Builder', status: 'verified' },
    event: 'Splunk Agentic Ops Hackathon (Security track)',
    licence: 'MIT',
    links: [
      { label: 'Live demo', href: 'https://breach-pilot.vercel.app', kind: 'demo' },
      { label: 'Source', href: gh('BreachPilot'), kind: 'source' },
      { label: 'Research document (PDF)', href: '/proof/breachpilot-research/BreachPilot_Research_Document.pdf', kind: 'paper' },
    ],
    problem: ['Analysts lose time hopping between SPL searches after an alert; alert fatigue does the rest.'],
    architecture: [
      { label: 'Web console' },
      { label: 'Investigation API' },
      { label: 'Query planner', detail: 'Short, scoped SPL templates.' },
      { label: 'MCP client adapter', detail: 'JSON-RPC tools/call to a Splunk MCP server.' },
      { label: 'Evidence correlator + rule-based risk score' },
      { label: 'Response plan' },
    ],
    decisions: [
      { title: 'Narrow, explainable queries', body: 'Short SPL queries an analyst can verify, shown in a visible panel.' },
      { title: 'Demo mode must work offline', body: 'Seventeen synthetic events let anyone run the workflow without Splunk.' },
    ],
    contribution: [{ text: 'Built by BeBecpp for the hackathon (README).', status: 'verified' }],
    evidence: [
      { label: 'Scoring', value: 'Rule-based — there is no LLM call in the code.' },
      { label: 'Real mode', value: 'Structured for a Splunk MCP server; live use not evidenced.' },
      { label: 'Result', value: 'No hackathon result stated.' },
    ],
    limitations: ['Public demo uses synthetic Splunk-style data.'],
    commit: '058f4fc',
    updated: '2026-06-14',
  },
  {
    slug: 'taliinatlas',
    name: 'TaliinAtlas',
    logo: { src: '/projects/taliinatlas-logo.webp', alt: 'TaliinAtlas logo', width: 1200, height: 400, kind: 'logo', tone: 'light' },
    year: 2026,
    kind: 'Prototype',
    status: 'Prototype',
    line: 'Turn a confusing topic into a map you can walk.',
    summary:
      'A learning-map platform that turns topics, notes and goals into interactive knowledge graphs with dependencies, unlock states and a “fog of knowledge” over what is not yet learned.',
    domains: ['AI', 'Web'],
    stack: ['Next.js 15', 'React 19', 'TypeScript', 'React Flow', 'Framer Motion', 'Zod'],
    role: { text: 'Builder', status: 'owner' },
    links: [{ label: 'Source', href: gh('TaliinAtlas'), kind: 'source' }],
    problem: ['Students struggle when information is unstructured, hard to prioritise and disconnected from progress.'],
    architecture: [
      { label: 'Local classifier', detail: 'Tokenizer, Naive Bayes, nearest-centroid ensemble trained in-repo.' },
      { label: 'Graph planner', detail: 'Templates → dependency graph.' },
      { label: 'Lesson + quiz generators' },
      { label: 'React Flow map + localStorage' },
      { label: 'External model integration', planned: true },
    ],
    decisions: [{ title: 'No external LLM', body: 'Classification and planning run locally; nothing leaves the browser.' }],
    contribution: [{ text: 'README is written in the first person (“I built TaliinAtlas”).', status: 'owner' }],
    evidence: [{ label: 'Model evaluation', value: 'Held-out set of only 28 examples — not a meaningful benchmark.' }],
    limitations: ['Screenshots referenced in the README are missing from the repository.', 'Demo URL looks like a per-deployment preview.'],
    commit: '3195b38',
    updated: '2026-05-26',
  },
  {
    slug: 'subtalk',
    name: 'SubTalk',
    year: 2026,
    kind: 'Prototype',
    status: 'Built for one private event',
    line: 'Live captions that would rather say nothing than say something wrong.',
    summary:
      'A live caption engine for an existing Zoom meeting: speech recognition, language detection and translation into two languages at once, with guards that withhold uncertain names, numbers and references instead of guessing. Built for one private event; the event itself is not described here.',
    domains: ['AI', 'Web'],
    stack: ['Python 3.12', 'FastAPI', 'faster-whisper', 'Claude API', 'Zoom caption API', 'WebSockets'],
    role: { text: 'Builder', status: 'owner' },
    links: [],
    problem: [
      'Guests following a live speech in another language need captions within seconds, and a wrong caption (a misheard name, an invented reference, a dropped “not”) is worse than none.',
      'The tool must never be able to change the meeting itself.',
    ],
    architecture: [
      { label: 'Audio sender', detail: 'Mixer input on the Zoom host computer, streamed over the LAN.' },
      { label: 'VAD + Whisper', detail: 'Voice activity detection, then local speech recognition on a GPU machine.' },
      { label: 'Language decision', detail: 'Uncertain language is withheld, not guessed.' },
      { label: 'Glossary + citation guard', detail: 'Names, numbers, terms and references are checked against a reviewed glossary.' },
      { label: 'Translation', detail: 'Both target languages from one Claude request.' },
      { label: 'Caption gate → Zoom', detail: 'Sequenced POSTs to the meeting’s caption URL; output starts off after every restart; E-STOP.' },
    ],
    decisions: [
      { title: 'Silence over invention', body: 'Garbled recognition, invented references, names and numbers are withheld. References, numbers and negations are treated as unbreakable units when captions are split.' },
      { title: 'Caption URL only', body: 'SubTalk holds only the caption token: no Zoom credentials, so it cannot touch attendees, audio, video or the invitation.' },
      { title: 'Evidence levels', body: 'Every result in the repo is labelled mock, live-API, HTTP-accepted, observed or pending, so a test pass is never mistaken for a real-world result.' },
    ],
    contribution: [{ text: 'Repository authored under the owner’s GitHub account.', status: 'owner' }],
    evidence: [
      { label: 'Automated tests', value: '457 unit and integration tests passing on Python 3.12 and 3.13 (mock mode), plus 11 browser end-to-end tests.' },
      { label: 'Translation latency', value: 'p50 1.64 s, p95 2.39 s over 52 live API cases.' },
      { label: 'Zoom delivery', value: 'Caption POST p50 0.49 s over 13 requests in a real test meeting; captions observed in the Zoom web client.' },
      { label: 'Soak test', value: '120 s with injected Zoom and API faults: 0 safety violations, memory flat.' },
    ],
    limitations: [
      'GPU speech-recognition latency and accuracy on real audio were not yet measured when the repo was last updated.',
      'Whether it ran at the event is not stated in the source, so it is not claimed here.',
      'No public link: the public repository also contains private event documents.',
    ],
    ai: 'The repository includes a CLAUDE.md, indicating Claude Code was used during development; translation itself runs on the Claude API.',
    ownerReview: [
      'Remove the private event documents (event/ folder, names in README and glossary) from the public repo and its history before linking it',
      'Confirm whether SubTalk ran at the event, and how it went',
    ],
    commit: '0ecb2db',
    updated: '2026-11-05',
  },
  {
    slug: 'aicad',
    name: 'AiCAD',
    year: 2026,
    kind: 'Prototype',
    status: 'Prototype',
    line: 'Marked-up floor plans in, clean CAD out. Unknown numbers become questions.',
    summary:
      'Turns a photo, PDF or DWG of a printed floor plan with hand-drawn red and blue markup into clean, layered CAD geometry, and lists every dimension it could not read as a question instead of guessing.',
    domains: ['AI', 'Research'],
    stack: ['Python', 'OpenCV', 'Shapely', 'ezdxf', 'PyMuPDF', 'Claude API'],
    role: { text: 'Builder', status: 'owner' },
    links: [{ label: 'Source', href: gh('AiCAD'), kind: 'source' }],
    problem: ['Clients mark up printed office plans by hand; redrawing those notes into CAD is slow and easy to get wrong.'],
    architecture: [
      { label: 'Photo normalise', detail: 'Rotation, lighting, column detection; a homography from the grid dimensions maps pixels to millimetres.' },
      { label: 'Vectorise', detail: 'Printed ink to straight walls; doubled walls split, coordinates snapped to the grid, door arcs fitted with RANSAC.' },
      { label: 'Markup', detail: 'Red notes become clean symbols; a written number places the element at exactly that distance with a real DIMENSION.' },
      { label: 'DXF layers', detail: 'Grid, walls, doors, columns, dimensions, notes and checks on standard layers.' },
      { label: 'Vision reading', detail: 'Reading room names and dimensions with a vision model.', planned: true },
    ],
    decisions: [
      { title: 'Never guess a number', body: '“Sketch = intent, written number = precision, catalogue = real size.” Any number it cannot read is written to a questions list.' },
      { title: 'Client drawings stay private', body: 'Plans, outputs and job data are excluded from the public repository.' },
    ],
    contribution: [{ text: 'Repository authored under the owner’s GitHub account.', status: 'owner' }],
    evidence: [{ label: 'Results', value: 'None published: every input is a client drawing, so there are no screenshots or accuracy figures to show.' }],
    limitations: ['No automated tests in the repository.', 'Reading the page is still done by hand in a job file; the vision step is planned.', 'DWG output depends on an external converter.'],
    ownerReview: ['Confirm the public repo name and package name do not identify a client', 'A synthetic sample plan would allow a real before/after figure'],
    commit: 'a29ec56',
    updated: '2026-11-12',
  },
];

export const featured = projects.filter((p) => p.featured !== undefined).sort((a, b) => (a.featured ?? 0) - (b.featured ?? 0));
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const verifyLabel: Record<Verify, string> = {
  verified: 'In source',
  owner: 'Owner-reported',
  confirm: 'To confirm',
};
