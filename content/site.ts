/** Site-wide configuration. Public channels only: no phone, no personal address, no school. */
export const site = {
  name: 'Nero',
  fullName: 'Bayarbayasgalan Enkhtulga',
  title: 'Nero — Build. Break. Repeat.',
  description:
    'Nero (Bayarbayasgalan Enkhtulga) is a student technical founder and independent builder from Mongolia exploring AI systems, defensive security, research and the strange problems that turn curiosity into code.',
  url: 'https://nero-azure.vercel.app',
  location: 'Mongolia',
} as const;

export type NavItem = { href: string; label: string; note: string };

/** Five primary destinations (handoff rule) + two secondary rooms. */
export const primaryNav: NavItem[] = [
  { href: '/work', label: 'Work', note: 'featured + archive' },
  { href: '/story', label: 'Story', note: 'becoming nero' },
  { href: '/proof', label: 'Proof', note: 'the vault' },
  { href: '/lab', label: 'Lab', note: 'the rabbit hole' },
];
export const contactNav: NavItem = { href: '/contact', label: 'Contact', note: 'say hi' };
export const secondaryNav: NavItem[] = [
  { href: '/experience', label: 'Experience', note: 'roles + teams' },
  { href: '/security', label: 'Security', note: 'ctf + writeups' },
];

export type Channel = {
  id: string;
  label: string;
  handle: string;
  href: string;
  /** verified = the owner's own public, already-published channel; pending = awaiting owner confirmation. */
  status: 'verified' | 'pending';
  note?: string;
};

/**
 * Public channels. Email is intentionally absent until the owner confirms which
 * address is public (the previous site showed a personal one).
 */
export const channels: Channel[] = [
  { id: 'github', label: 'GitHub', handle: 'BeBecpp', href: 'https://github.com/BeBecpp', status: 'verified', note: 'Every project on this site links to its source here.' },
  { id: 'linkedin', label: 'LinkedIn', handle: 'bayarbayasgalan-enkhtulga', href: 'https://www.linkedin.com/in/bayarbayasgalan-enkhtulga', status: 'pending', note: 'Canonical URL to be confirmed.' },
  { id: 'x', label: 'X', handle: '@nero_4040', href: 'https://x.com/nero_4040', status: 'verified' },
];
