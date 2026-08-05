import { ProjectExplorer } from '@/components/ProjectExplorer';
import { projects } from '@/lib/data';

export const metadata = {
  title: 'Projects',
  description: 'A curated archive of AI, security, robotics, education, and systems projects by Nero_404.',
};

export default function ProjectsPage() {
  return (
    <section className="page projects-page">
      <div className="page-intro projects-intro">
        <span>PROJECT ARCHIVE / CURATED FROM GITHUB</span>
        <h1>All meaningful projects.<br /><em>The noise stays hidden.</em></h1>
        <p>
          This page brings together the strongest public work across AI products, defensive security, robotics and hardware, education, games, and software experiments. Related repositories are grouped as one project when that tells the story better.
        </p>
      </div>
      <ProjectExplorer projects={projects} />
    </section>
  );
}
