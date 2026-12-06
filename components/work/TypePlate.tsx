import type { Project } from '@/content/projects';

/** No approved visual: set the project in type, with its own architecture as the drawing. */
export function TypePlate({ p }: { p: Project }) {
  return (
    <span className="tplate" aria-hidden="true">
      <span className="tplate__stack mono">{p.stack.slice(0, 4).join(' · ')}</span>
      <ol className="tplate__flow mono">
        {p.architecture.slice(0, 5).map((a, k) => (
          <li key={a.label} className={a.planned ? 'is-planned' : undefined}>
            <b>{String(k + 1).padStart(2, '0')}</b> {a.label}
          </li>
        ))}
      </ol>
      <span className="tplate__name">{p.name}</span>
    </span>
  );
}
