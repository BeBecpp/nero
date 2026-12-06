import type { ChannelIcon } from '@/content/site';

/**
 * Monoline channel glyphs (24px grid, 1.7 stroke). Shapes adapted from Feather Icons (MIT); the X mark is drawn here.
 * Every stroke carries pathLength=1 so CSS can redraw it on hover (.sicon), and a vermilion bar — the NERO mark's
 * signal — slides in at the corner.
 */
const P = { pathLength: 1 } as const;

const GLYPH: Record<ChannelIcon, React.ReactNode> = {
  github: <path {...P} d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />,
  linkedin: (
    <>
      <path {...P} d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <path {...P} d="M2 9h4v12H2z" />
      <circle {...P} cx="4" cy="4" r="2" />
    </>
  ),
  instagram: (
    <>
      <rect {...P} x="2" y="2" width="20" height="20" rx="5.5" />
      <circle {...P} cx="12" cy="12" r="4.2" />
      <path {...P} d="M17.5 6.5h.01" />
    </>
  ),
  x: (
    <>
      <path {...P} d="M3.5 3.5h4.6l12.4 17h-4.6z" />
      <path {...P} d="M20 3.5l-6.9 7.6M10.9 12.9L4 20.5" />
    </>
  ),
  facebook: <path {...P} d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  youtube: (
    <>
      <path {...P} d="M22.5 6.4a2.8 2.8 0 0 0-1.9-2C18.9 4 12 4 12 4s-6.9 0-8.6.5a2.8 2.8 0 0 0-1.9 2A29 29 0 0 0 1 11.8a29 29 0 0 0 .5 5.3A2.8 2.8 0 0 0 3.4 19c1.7.5 8.6.5 8.6.5s6.9 0 8.6-.5a2.8 2.8 0 0 0 1.9-2 29 29 0 0 0 .5-5.2 29 29 0 0 0-.5-5.4z" />
      <path {...P} d="M9.8 15l5.7-3.2-5.7-3.3z" />
    </>
  ),
  web: (
    <>
      <circle {...P} cx="12" cy="12" r="10" />
      <path {...P} d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </>
  ),
  mail: (
    <>
      <path {...P} d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
      <path {...P} d="M22 6l-10 7L2 6" />
    </>
  ),
};

export function SocialIcon({ icon, className = '' }: { icon: ChannelIcon; className?: string }) {
  return (
    <span className={`sicon ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {GLYPH[icon]}
      </svg>
      <i className="sicon__sig" />
    </span>
  );
}
