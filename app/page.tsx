import Link from 'next/link';
import { Orb } from '@/components/Orb';
import { ProjectCard } from '@/components/ProjectCard';
import { achievements, featuredProjects, skillGroups, socialLinks } from '@/lib/data';

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">FOUNDER PORTFOLIO · BAYARBAYASGALAN ENKHTULGA</div>
          <h1>
            I build products that
            <br /> investigate, teach,
            <br /><em>protect, and create.</em>
          </h1>
          <p className="lede">
            I&apos;m BeBe / Nero_404 — a 15-year-old high-school builder from Darkhan, Mongolia. I work across practical AI, defensive security, product systems, computer vision, and robotics-oriented experiments.
          </p>
          <div className="hero-proof">
            <span>MONGOLIA&apos;S YOUNGEST FOUNDER</span>
            <span>30+ BUILDS &amp; PROTOTYPES</span>
            <span>NOtFound_404 TEAM LEAD</span>
          </div>
          <div className="actions">
            <Link className="button primary" href="/projects">Explore projects</Link>
            <a className="button" href="#achievements">View achievements</a>
          </div>
        </div>
        <Orb />
      </section>

      <section className="proof-strip" aria-label="Selected proof">
        <div><b>30+</b><span>projects and prototypes</span></div>
        <div><b>2nd</b><span>HZ U18 cybersecurity</span></div>
        <div><b>#34</b><span>national AI Engineering</span></div>
        <div><b>Top 150</b><span>AITU international CTF</span></div>
      </section>

      <section className="home-section featured-projects" id="projects">
        <div className="section-heading">
          <div>
            <span>01 / FEATURED PROJECTS</span>
            <h2>Three projects that best explain how I build.</h2>
          </div>
          <Link className="textlink" href="/projects">Show all projects →</Link>
        </div>
        <div className="featured-project-grid">
          {featuredProjects.map((project) => (
            <ProjectCard key={project.slug} project={project} featured />
          ))}
        </div>
      </section>

      <section className="home-section founder-note">
        <div className="founder-note-copy">
          <span>02 / BUILDER PATTERN</span>
          <h2>Project-first. Product-minded. Built to be judged by the work.</h2>
          <p>
            My older portfolio focused on one clear idea: real projects are the proof. That is still the core here. I build end-to-end — problem framing, interface, logic, backend boundaries, documentation, deployment, testing, and iteration — then keep the strongest work visible.
          </p>
        </div>
        <div className="founder-console" aria-label="Builder profile summary">
          <div className="console-head"><span>nero.profile</span><b>ACTIVE</b></div>
          <p><i>identity</i><strong>AI + security + product systems builder</strong></p>
          <p><i>direction</i><strong>useful tools, honest engineering, clean demos</strong></p>
          <p><i>range</i><strong>software · computer vision · sensors · CTF</strong></p>
          <p><i>standard</i><strong>ship proof, not only ideas</strong></p>
          <div className="console-arm" aria-hidden="true"><i /><i /><i /></div>
        </div>
      </section>

      <section className="home-section achievements-section" id="achievements">
        <div className="section-heading">
          <div>
            <span>03 / ACHIEVEMENTS &amp; CREDENTIALS</span>
            <h2>Awards, rankings, certificates, leadership, and major milestones.</h2>
          </div>
        </div>
        <div className="achievement-grid">
          {achievements.map((achievement, index) => (
            <article className="achievement-card" key={achievement.title}>
              <div className="achievement-top">
                <small>{String(index + 1).padStart(2, '0')} · {achievement.type}</small>
                <b>{achievement.value}</b>
              </div>
              <h3>{achievement.title}</h3>
              <p>{achievement.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section skills-section" id="skills">
        <div className="section-heading">
          <div>
            <span>04 / SKILL SYSTEM</span>
            <h2>The tools behind the projects.</h2>
          </div>
          <p>
            Grouped by what the work demonstrates: AI and backend systems, product engineering, defensive security, hardware, algorithms, and communication.
          </p>
        </div>
        <div className="skills-grid">
          {skillGroups.map((group, index) => (
            <article className="skill-card" key={group.title}>
              <small>0{index + 1}</small>
              <h3>{group.title}</h3>
              <div className="skill-list">
                {group.items.map((item) => <span key={item}>{item}</span>)}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section journey-section">
        <div className="section-heading">
          <div>
            <span>05 / SELECTED MILESTONES</span>
            <h2>From self-taught experiments to international rooms.</h2>
          </div>
        </div>
        <div className="journey-list">
          <article><b>01</b><div><h3>Self-taught foundation</h3><p>Built skills through Python, C++, web systems, AI experiments, competitive programming, CTF practice, and many technical presentations.</p></div></article>
          <article><b>02</b><div><h3>Team leadership</h3><p>Leads NOtFound_404, a junior CTF team focused on legal practice, defensive security, useful tools, and stronger international participation.</p></div></article>
          <article><b>03</b><div><h3>International participation</h3><p>Accepted to AdventureX 2026 as a Creator Seat participant and connected a Mongolia-based student-builder story with a broader technical community.</p></div></article>
          <article><b>04</b><div><h3>Founder direction</h3><p>Moved from isolated experiments toward owning complete product direction, selecting stronger problems, and presenting a credible founder portfolio.</p></div></article>
        </div>
      </section>

      <section className="home-section contact-cta">
        <div>
          <span>06 / CONTACT</span>
          <h2>Have a serious project, collaboration, or opportunity?</h2>
          <p>AI products, robotics, defensive security, internships, international programs, and technically ambitious builds.</p>
        </div>
        <div className="contact-cta-actions">
          <Link className="button primary" href="/contact">Send a message</Link>
          <a className="button" href={socialLinks[0].url} target="_blank" rel="noreferrer">Open GitHub ↗</a>
        </div>
      </section>
    </>
  );
}
