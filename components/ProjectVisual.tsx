import type { Project } from '@/lib/data';

export function ProjectVisual({ project }: { project: Project }) {
  return (
    <div className={`project-visual visual-${project.visual}`} aria-hidden="true">
      <div className="visual-grid" />
      <span className="visual-label">{project.category}</span>
      <strong>{project.title.slice(0, 2).toUpperCase()}</strong>
      <div className="visual-orbit"><i /><i /><i /></div>
      <div className="visual-arm"><i /><i /><i /></div>
      <div className="visual-scan" />
    </div>
  );
}
