import type { Project } from '@/content/projects';

/** The project's own mark if one exists; otherwise its name set in type. Never an invented logo. */
export function ProjectMark({ p, size = 'md', className = '' }: { p: Project; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  if (p.logo && p.logo.kind === 'logo' && p.logo.width / p.logo.height > 2) {
    const h = size === 'lg' ? 44 : size === 'md' ? 30 : 20;
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={`pmark pmark--img ${className}`} src={p.logo.src} alt={p.name} height={h} width={Math.round((h * p.logo.width) / p.logo.height)} />;
  }
  return <span className={`pmark pmark--type pmark--${size} ${className}`}>{p.name}</span>;
}
