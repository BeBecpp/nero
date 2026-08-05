'use client';

import { useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import { ProjectCard } from '@/components/ProjectCard';
import type { Project, ProjectCategory } from '@/lib/data';

const categories: Array<'All' | ProjectCategory> = [
  'All',
  'AI Products',
  'Security',
  'Robotics & Hardware',
  'Education',
  'Creative & Systems',
];

export function ProjectExplorer({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState<(typeof categories)[number]>('All');
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return projects.filter((project) => {
      const categoryMatches = category === 'All' || project.category === category;
      const queryMatches = !normalized || [
        project.title,
        project.label,
        project.description,
        project.category,
        ...project.stack,
      ].join(' ').toLowerCase().includes(normalized);
      return categoryMatches && queryMatches;
    });
  }, [category, projects, query]);

  return (
    <>
      <div className="project-toolbar">
        <div className="project-filters" aria-label="Project categories">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={category === item ? 'active' : ''}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <label className="project-search">
          <span>Search projects</span>
          <input
            value={query}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)}
            placeholder="AI, security, Python, robotics..."
          />
        </label>
      </div>

      <div className="project-result-line">
        <span>{visible.length} curated projects</span>
        <small>Experiments with little public proof are intentionally hidden.</small>
      </div>

      <div className="all-projects-grid">
        {visible.map((project) => <ProjectCard key={project.slug} project={project} />)}
      </div>

      {visible.length === 0 && (
        <div className="empty-projects">
          No project matches that filter. Try another category or search term.
        </div>
      )}
    </>
  );
}
