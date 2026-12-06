/** Site-wide configuration. Public channels only: no phone, no personal address, no school. */
export const site = {
  name: 'Nero',
  fullName: 'Bayarbayasgalan Enkhtulga',
  title: 'Nero — Build. Break. Repeat.',
  description:
    'Nero (Bayarbayasgalan Enkhtulga) is a builder from Mongolia and co-founder & CEO of ZEVQORA, working across AI engineering, cybersecurity, research and full-stack engineering — and the strange problems that turn curiosity into code.',
  url: 'https://nero-azure.vercel.app',
  location: 'Mongolia',
  x: '@nero_4040',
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

export type ChannelIcon = 'github' | 'linkedin' | 'instagram' | 'x' | 'facebook' | 'youtube' | 'web' | 'mail';

export type Channel = {
  id: string;
  label: string;
  handle: string;
  href: string;
  icon: ChannelIcon;
  /** primary = the four main channels; secondary = present, quieter. */
  tier: 'primary' | 'secondary';
  /** One line on what you'll find there. */
  note: string;
};

/** Who this is. Public facts the owner supplied; no phone, age, school or address. */
export const identity = {
  fullName: 'Bayarbayasgalan Enkhtulga',
  name: 'Nero',
  aliases: ['Nero_404', 'BeBe'],
  location: 'Mongolia',
  role: 'Co-founder & CEO',
  company: 'ZEVQORA',
  focus: ['AI Engineering', 'Cybersecurity', 'Research', 'Full-Stack Engineering', 'Entrepreneurship'],
  email: 'bayarbayasgalanbb@gmail.com',
  /** What people can reach out about. */
  open: [
    { k: 'Collaboration', v: 'Projects, hackathon teams, open source' },
    { k: 'Internships', v: 'AI engineering, security, full-stack' },
    { k: 'Research', v: 'Applied AI, security, odd questions worth testing' },
    { k: 'Startups', v: 'Founders, early users and investors around ZEVQORA' },
  ],
} as const;

/**
 * Owner-supplied public profiles. Checked before publishing: some answered directly; LinkedIn, Instagram and
 * Facebook sit behind login walls for automated checks, so they rest on the owner's own confirmation.
 */
export const channels: Channel[] = [
  { id: 'github', label: 'GitHub', handle: 'BeBecpp', href: 'https://github.com/BeBecpp', icon: 'github', tier: 'primary', note: 'Source for nearly everything on this site' },
  { id: 'linkedin', label: 'LinkedIn', handle: '/bayarbayasgalan-enkhtulga', href: 'https://www.linkedin.com/in/bayarbayasgalan-enkhtulga/', icon: 'linkedin', tier: 'primary', note: 'The professional version' },
  { id: 'instagram', label: 'Instagram', handle: '@nero_the_dev', href: 'https://www.instagram.com/nero_the_dev/', icon: 'instagram', tier: 'primary', note: 'Builds, events, behind the scenes' },
  { id: 'x', label: 'X', handle: '@nero_4040', href: 'https://x.com/nero_4040', icon: 'x', tier: 'primary', note: 'Thinking out loud' },
  { id: 'facebook', label: 'Facebook', handle: 'BeBetheDev', href: 'https://www.facebook.com/BeBetheDev/', icon: 'facebook', tier: 'secondary', note: 'For friends back home' },
];

export const primaryChannels = channels.filter((c) => c.tier === 'primary');
export const secondaryChannels = channels.filter((c) => c.tier === 'secondary');

/** ZEVQORA's own public channels, owner-supplied. */
export const zevqora = {
  name: 'ZEVQORA',
  tagline: 'Make AI lighter.',
  url: 'https://zevqora.vercel.app/',
  channels: [
    { id: 'z-web', label: 'Website', handle: 'zevqora.vercel.app', href: 'https://zevqora.vercel.app/', icon: 'web' },
    { id: 'z-github', label: 'GitHub', handle: 'ZEVQORA', href: 'https://github.com/ZEVQORA', icon: 'github' },
    { id: 'z-linkedin', label: 'LinkedIn', handle: 'zevqora', href: 'https://www.linkedin.com/company/zevqora/', icon: 'linkedin' },
    { id: 'z-instagram', label: 'Instagram', handle: '@zevqora.ai', href: 'https://www.instagram.com/zevqora.ai/', icon: 'instagram' },
    { id: 'z-x', label: 'X', handle: '@zevqora', href: 'https://x.com/zevqora', icon: 'x' },
    { id: 'z-youtube', label: 'YouTube', handle: '@ZEVQORA', href: 'https://www.youtube.com/@ZEVQORA', icon: 'youtube' },
  ] as { id: string; label: string; handle: string; href: string; icon: ChannelIcon }[],
} as const;
