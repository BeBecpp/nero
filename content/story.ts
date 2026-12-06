/**
 * BECOMING NERO — the owner's own first-person biography (handoff PERSONAL_STORY.md),
 * split into six chapters. Wording is the owner's; connective lines added for the
 * web are kept short and factual and are marked `bridge` so the owner can review them.
 *
 * "I started writing code at eight" — from the owner ("8 nastaigaasaa code bichsen").
 * It is an age at the start, not a current age.
 */

export type StoryScene = 'assembly' | 'lattice' | 'rig' | 'attractor' | 'ribbon' | 'signal';

export type Chapter = {
  n: string;
  id: string;
  title: string;
  kicker: string;
  scene: StoryScene;
  sceneLabel: string;
  /** Paragraphs in the owner's words. */
  body: string[];
  /** Short connective sentences added for the web; owner to review. */
  bridge?: string;
  pull?: string;
  note: string;
  proof?: { label: string; href: string }[];
  layout: 'left' | 'right' | 'wide';
};

export const chapters: Chapter[] = [
  {
    n: '01',
    id: 'spark',
    title: 'The Spark',
    kicker: 'curiosity · robotics',
    scene: 'assembly',
    sceneLabel: 'Fig. S1 — exploded assembly (procedural)',
    body: [
      'I got into programming because I wanted to understand how things worked. At first, a program running at all felt like a small victory. Then came broken prototypes, experiments, and the realization that there was usually a better question hiding behind the first one.',
    ],
    bridge: 'I started writing code at eight. Later the code started leaving the screen: sensors, microcontrollers, a wearable that speaks when something is in the way.',
    pull: 'a better question hiding behind the first one',
    note: 'it ran. that was the whole win.',
    proof: [{ label: 'Aura Guide', href: '/work/aura-guide' }],
    layout: 'left',
  },
  {
    n: '02',
    id: 'hacker',
    title: 'The Hacker Mindset',
    kicker: 'security · algorithms · ctf',
    scene: 'lattice',
    sceneLabel: 'Fig. S2 — graph lattice, luminance → ASCII',
    body: [
      'Over time I became more interested in what makes a system reliable: what happens when a device disappears, a model gives the wrong answer, or an assumption doesn’t hold?',
    ],
    bridge: 'Security competitions turned that question into a habit. For practice, I built a small attack–defense arena so my team could break things without breaking anyone else’s.',
    pull: 'what happens when … an assumption doesn’t hold?',
    note: 'authorized targets only.',
    proof: [
      { label: 'Security', href: '/security' },
      { label: 'BreachPilot', href: '/work/breachpilot' },
    ],
    layout: 'right',
  },
  {
    n: '03',
    id: 'reality',
    title: 'From Code to Reality',
    kicker: 'engineering · teams',
    scene: 'rig',
    sceneLabel: 'Fig. S3 — two-camera rig, wire → solid',
    body: [
      'That curiosity has taken me across computer vision, embedded systems, AI applications, cybersecurity competitions and research. At AdventureX 2026 in Hangzhou, I worked with a team on Dolly, a local-first production system that connects real cameras, audio and production software. It was a lesson in how ideas turn into systems when hardware, time, and collaboration are real constraints.',
    ],
    bridge: 'At NASA Space Apps 2026 in Ulaanbaatar, our team’s pre-registered test failed — and the app we shipped says so on its first screen.',
    pull: 'when hardware, time, and collaboration are real constraints',
    note: 'team builds. team credit.',
    proof: [
      { label: 'Dolly', href: '/work/dolly' },
      { label: 'PARALLAX X', href: '/work/parallax-x' },
    ],
    layout: 'wide',
  },
  {
    n: '04',
    id: 'rabbit-hole',
    title: 'The Rabbit Hole',
    kicker: 'research · computational maths',
    scene: 'attractor',
    sceneLabel: 'Fig. S4 — Lorenz attractor, 6,000 particles',
    body: [
      'GlyphProof-MN came from a different sort of question: when can two Mongolian Unicode sequences be said to shape equivalently within a clearly stated model? I explored proof certificates, contextual rules and a real renderer as part of a reproducible research prototype. It made me more interested in evidence than impressive-sounding claims.',
    ],
    bridge: 'The same itch led to a numerical experiment with a wave packet in an uneven magnetic field — small, reproducible, and honest about what it doesn’t prove.',
    pull: 'more interested in evidence than impressive-sounding claims',
    note: 'not peer-reviewed. yet.',
    proof: [
      { label: 'GlyphProof-MN', href: '/work/glyphproof-mn' },
      { label: 'Magnetic Coherent States', href: '/work/magnetic-coherent-states' },
    ],
    layout: 'left',
  },
  {
    n: '05',
    id: 'founder',
    title: 'The Founder',
    kicker: 'zevqora · ai optimisation',
    scene: 'ribbon',
    sceneLabel: 'Fig. S5 — dense lattice → one light ribbon',
    body: [
      'Today I’m co-founding ZEVQORA with a simple mission: make AI lighter. We are exploring ways to replace expensive execution paths where it makes sense, measure the quality and performance tradeoffs, and keep humans in control of changes.',
    ],
    pull: 'make AI lighter',
    note: 'no savings claimed until we measure them.',
    proof: [{ label: 'ZEVQORA', href: '/work/zevqora' }],
    layout: 'right',
  },
  {
    n: '06',
    id: 'still-building',
    title: 'Still Building',
    kicker: 'community · what’s next',
    scene: 'signal',
    sceneLabel: 'Fig. S6 — The Signal',
    body: [
      'Beyond individual projects, I like building with other people. CTF teams, maker communities, and a planned local hackathon give me a chance to share the process of learning and creating.',
      'I am still figuring things out. I’d rather show the work, share the lessons, and keep building.',
    ],
    pull: 'keep building',
    note: 'build. break. repeat.',
    proof: [
      { label: 'Experience', href: '/experience' },
      { label: 'Contact', href: '/contact' },
    ],
    layout: 'wide',
  },
];
