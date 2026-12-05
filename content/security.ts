/**
 * Security page content. Only authorized, self-hosted or competition work.
 * Competition results stay out until an official source exists (see content/proof).
 */
export const arena = {
  name: '0xZvvd Arena v2',
  line: 'A 15-minute attack–defense arena for three players.',
  summary:
    'A self-hosted mini CTF for team practice: two attackers split a puzzle chain between them while one defender runs locks, honeypots and cooldowns against them. No database, no dependencies — one Node server and in-memory state, so a round can be reset in seconds.',
  source: 'https://github.com/BeBecpp/0xZvvd',
  facts: [
    ['Format', 'Mixed attack–defense, 3 players, 1 flag'],
    ['Round', '15 minutes, live'],
    ['Server', 'Single Node file, built-in http module, no dependencies'],
    ['State', 'In memory only; secrets from environment variables'],
    ['Deploy', 'Render (free tier)'],
  ] as [string, string][],
  chain: [
    { step: 'Recon', detail: 'Read a status endpoint more carefully than it wants you to.' },
    { step: 'Artifact', detail: 'Find a storage object whose name you were not given.' },
    { step: 'Shards', detail: 'Each attacker holds half of the proof — they must cooperate.' },
    { step: 'Merge', detail: 'Combine the shards into one proof.' },
    { step: 'Vault', detail: 'Submit before the defender locks you out.' },
  ],
  defence: ['Endpoint locks', 'Honeypot routes', 'Per-player cooldowns', 'Admin view of the live round'],
};

export const principles = [
  'Only authorized targets: competitions, my own systems, or systems I have written permission to test.',
  'No exploit details for unpatched third-party systems.',
  'Results are published only with an official source — qualification is not a final rank.',
];
