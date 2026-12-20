import { usePortfolio } from "@/data/content";
import { useState } from "react";
import { ArrowUpRight, Github } from "lucide-react";
import type { Content } from "@/data/content";
type Project = Content["projects"][number];
function Work({ project, index }: { project: Project; index: number }) {
  return (
    <article className={`work-item ${index === 0 ? "work-featured" : ""}`}>
      {project.image && (
        <div className="work-image">
          <img
            src={project.image}
            alt={`${project.title} application screenshot`}
            loading="lazy"
            decoding="async"
            width="1440"
            height="900"
          />
          {index === 0 && project.featured && <span className="image-label">FEATURED</span>}
        </div>
      )}
      <div className="work-meta">
        <div>
          <span className="eyebrow">
            {String(index + 1).padStart(2, "0")} / {project.period}
          </span>
          <h3>{project.title}</h3>
        </div>
        <div className="work-links">
          {project.links.github && (
            <a
              href={project.links.github}
              target="_blank"
              rel="noreferrer"
              aria-label={`${project.title} source code`}
            >
              <Github size={18} />
            </a>
          )}
          {project.links.live && (
            <a href={project.links.live} target="_blank" rel="noreferrer">
              {project.links.live.includes("youtube") ? "Demo" : "Live"}
              <ArrowUpRight size={16} />
            </a>
          )}
          {project.links.demo && (
            <a href={project.links.demo} target="_blank" rel="noreferrer">
              Demo ↗
            </a>
          )}
          {!project.links.demo && !project.links.live && !project.links.github && (
            <span>Internal project</span>
          )}
        </div>
      </div>
      <details className="project-details">
        <summary>{project.tagline || "Project details"}</summary>
        <p>{project.description}</p>
        <p>{project.role}</p>
        <ul>
          {project.features.map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ul>
        <p>{project.challenge}</p>
        <small>{project.tags.join(" · ")}</small>
      </details>
      <ul className="work-stack">
        {project.stack.slice(0, 5).map((tech) => (
          <li key={tech}>{tech}</li>
        ))}
      </ul>
    </article>
  );
}
export function Projects() {
  const { projects } = usePortfolio();
  const [expanded, setExpanded] = useState(false);
  const selected = projects.filter((p) => p.featured);
  const more = projects.filter((p) => !p.featured);
  return (
    <section id="projects" className="editorial-section" aria-labelledby="work-heading">
      <div className="editorial-heading">
        <div>
          <p className="eyebrow">01 / SELECTED WORK</p>
          <h2 id="work-heading">Projects</h2>
        </div>
      </div>
      <div className="work-grid">
        {[...selected, ...(expanded || !selected.length ? more : [])].map((project, index) => (
          <Work key={project.slug} project={project} index={index} />
        ))}
      </div>
      {more.length > 0 && selected.length > 0 && (
        <button
          className="archive-toggle"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
        >
          {expanded ? "Show selected work" : "Explore project archive"}
          <ArrowUpRight size={16} />
        </button>
      )}
    </section>
  );
}
