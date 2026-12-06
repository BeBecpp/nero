import type { Verify } from './projects';

/**
 * Roles, teams and organisations. Titles come from a public source or are marked
 * `confirm`. Dates appear only when a source states them.
 */
export type Role = {
  id: string;
  org: string;
  role: string;
  roleStatus: Verify;
  when: string;
  whenStatus: Verify;
  kind: 'founder' | 'team' | 'research' | 'community' | 'event';
  summary: string;
  team?: string;
  source?: { label: string; href: string };
  project?: string;
  status?: string;
  logo?: { src: string; alt: string; width: number; height: number };
};

export const roles: Role[] = [
  {
    id: 'zevqora',
    org: 'ZEVQORA',
    role: 'Co-founder & CEO',
    roleStatus: 'owner',
    when: '2026 — now',
    whenStatus: 'confirm',
    kind: 'founder',
    summary: 'AI execution optimisation: finding expensive paths in LLM applications, replaying lighter candidates and keeping changes human-reviewed.',
    project: 'zevqora',
    status: 'In development',
  },
  {
    id: 'hackthedarkhan',
    org: 'HACK THE DARKHAN',
    role: 'Founder & Executive Lead',
    roleStatus: 'owner',
    when: 'Planning — target January 2027',
    whenStatus: 'owner',
    kind: 'community',
    summary: 'A proposed youth hackathon in Darkhan and its event platform. Date, venue, sponsors and capacity are not confirmed; no attendance or impact is claimed before it happens.',
    team: 'Founding team with Хүслэн (Technology Lead) and Бат-Очир (Marketing Lead)',
    source: { label: 'Team repository (AGENTS.md)', href: 'https://github.com/V01D-404/hackthedarkhan' },
    status: 'Not confirmed',
    logo: { src: '/projects/hackthedarkhan-mark.webp', alt: 'HACK THE DARKHAN mark', width: 536, height: 522 },
  },
  {
    id: 'nasa-space-apps',
    org: 'NASA Space Apps Challenge 2026 · Ulaanbaatar',
    role: 'Team member, PARALLAX X',
    roleStatus: 'verified',
    when: '2026',
    whenStatus: 'verified',
    kind: 'event',
    summary: 'Team project on Earth analogs for Martian terrain. Repository owner for the submission. No judging outcome is stated.',
    source: { label: 'PARALLAX X README', href: 'https://github.com/BeBecpp/PARALLAX-X' },
    project: 'parallax-x',
  },
  {
    id: 'adventurex',
    org: 'AdventureX 2026 · Hangzhou',
    role: 'Team member, Dolly',
    roleStatus: 'owner',
    when: 'July 2026',
    whenStatus: 'owner',
    kind: 'event',
    summary: 'Built a local-first multi-camera production system with a team. Personal contribution and the owner-reported placement await confirmation.',
    project: 'dolly',
  },
  {
    id: 'splunk',
    org: 'Splunk Agentic Ops Hackathon',
    role: 'Builder, BreachPilot',
    roleStatus: 'verified',
    when: '2026',
    whenStatus: 'verified',
    kind: 'event',
    summary: 'Security-track submission: an MCP-structured triage agent for Splunk logs. No result stated.',
    source: { label: 'BreachPilot README', href: 'https://github.com/BeBecpp/BreachPilot' },
    project: 'breachpilot',
  },
  {
    id: 'skillproof',
    org: 'SkillProof AI',
    role: 'AI + Product + Backend Lead',
    roleStatus: 'verified',
    when: '2026',
    whenStatus: 'verified',
    kind: 'team',
    summary: 'Two-person build with Khuslen (FluxKnight): backend API, scoring, fallback reports and the product story.',
    source: { label: 'README credits', href: 'https://github.com/BeBecpp/SkillProof_AI' },
    project: 'skillproof-ai',
  },
  {
    id: 'research',
    org: 'Independent research',
    role: 'Author',
    roleStatus: 'verified',
    when: '2026',
    whenStatus: 'verified',
    kind: 'research',
    summary: 'GlyphProof-MN (formal methods for Mongolian shaping) and a numerical study of magnetic coherent states. Neither is peer-reviewed.',
    project: 'glyphproof-mn',
  },
  {
    id: 'ctf',
    org: '0xZvvd',
    role: 'CTF team participant',
    roleStatus: 'confirm',
    when: 'dates to confirm',
    whenStatus: 'confirm',
    kind: 'team',
    summary: 'Authorized CTF competitions with a team, plus a self-hosted practice arena. Competition results wait for official sources.',
    source: { label: 'Arena repository', href: 'https://github.com/BeBecpp/0xZvvd' },
  },
  {
    id: 'hackclub',
    org: 'Hack Club',
    role: 'Maker community participant',
    roleStatus: 'confirm',
    when: 'dates to confirm',
    whenStatus: 'confirm',
    kind: 'community',
    summary: 'Building and shipping in public with a global teen maker community. No staff role or sponsorship implied.',
  },
];
