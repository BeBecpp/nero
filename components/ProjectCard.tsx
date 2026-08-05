import type { Project } from '@/lib/data';
import { ProjectVisual } from '@/components/ProjectVisual';

export function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  return (
    <article className={`project-card ${featured ? 'project-card-featured' : ''}`} id={project.slug}>
      <ProjectVisual project={project} />
      <div className="project-card-copy">
        <div className="project-card-meta">
          <span>{project.label}</span>
          <small>{project.category}</small>
        </div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="tags">
          {project.stack.slice(0, featured ? 5 : 4).map((item) => <span key={item}>{item}</span>)}
        </div>
        <div className="project-links">
          {project.demo && <a href={project.demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
          <a href={project.repo} target="_blank" rel="noreferrer">Repository ↗</a>
        </div>
      </div>
    </article>
  );
}
