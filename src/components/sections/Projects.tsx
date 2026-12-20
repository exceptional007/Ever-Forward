import { previewImage } from "@/lib/preview-image";
import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ChevronDown,
  Github,
  Play,
  SlidersHorizontal,
  Star,
  CodeXml,
} from "lucide-react";
import { usePortfolio, type Content } from "@/data/content";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import "./projects.css";

type Project = Content["projects"][number];

function ProjectImage({ project, full = false }: { project: Project; full?: boolean }) {
  const [failed, setFailed] = useState("");
  if (!project.image || failed === project.image)
    return (
      <div className="project-placeholder">
        <CodeXml size={40} />
        {project.title}
      </div>
    );
  return (
    <div className={full ? "project-full" : "project-screen"}>
      {!full && (
        <div className="screen-bar" aria-hidden>
          <i />
          <i />
          <i />
        </div>
      )}
      <img
        src={previewImage(project.image)}
        srcSet={
          full &&
          previewImage(project.image) !== project.image &&
          window.matchMedia("(min-width:48rem)").matches &&
          navigator.onLine
            ? previewImage(project.image) + " 800w, " + project.image + " 1600w"
            : undefined
        }
        sizes="(max-width: 48rem) 100vw, 740px"
        alt={project.title + " screenshot"}
        loading={full ? "eager" : "lazy"}
        decoding="async"
        onError={() => setFailed(project.image ?? "")}
      />
    </div>
  );
}

function Links({ project }: { project: Project }) {
  const { github, live, demo } = project.links;
  if (!github && !live && !demo) return <span className="private-work">No public links</span>;
  const video = live && /(^|\.)(youtube\.com|youtu\.be)$/.test(new URL(live).hostname);
  return (
    <>
      {github && (
        <a
          href={github}
          target="_blank"
          rel="noreferrer"
          aria-label={project.title + " source code"}
        >
          <Github />
          Code
        </a>
      )}
      {live && (
        <a
          href={live}
          target="_blank"
          rel="noreferrer"
          aria-label={project.title + (video ? " demo" : " live site")}
        >
          {video ? (
            <>
              <Play />
              Demo
            </>
          ) : (
            <>
              Live
              <ArrowUpRight />
            </>
          )}
        </a>
      )}
      {demo && demo !== live && (
        <a href={demo} target="_blank" rel="noreferrer" aria-label={project.title + " demo"}>
          <Play />
          Demo
        </a>
      )}
    </>
  );
}

function Stack({ stack, compact = false }: { stack: string[]; compact?: boolean }) {
  const visible = compact ? stack.slice(0, 3) : stack;
  return visible.length ? (
    <ul className="project-tech" aria-label="Technologies">
      {visible.map((tech) => (
        <li key={tech}>{tech}</li>
      ))}
      {stack.length > visible.length && <li>+{stack.length - visible.length}</li>}
    </ul>
  ) : null;
}

function Work({ project, lead }: { project: Project; lead: boolean }) {
  return (
    <Dialog>
      <article className={"work-item" + (lead ? " project-lead" : "")}>
        <DialogTrigger className="project-stage" aria-label={"View " + project.title + " details"}>
          <ProjectImage project={project} />
        </DialogTrigger>
        <div className="project-copy">
          <div className="project-kicker">
            {project.featured && (
              <span>
                <Star size={12} fill="currentColor" />
                Featured
              </span>
            )}
            {project.period}
          </div>
          <h3>{project.title}</h3>
          <p>{project.tagline || project.description}</p>
          <Stack stack={project.stack} compact />
          <div className="project-actions">
            <DialogTrigger aria-label={project.title + " details"}>
              Details <ArrowRight />
            </DialogTrigger>
            <Links project={project} />
          </div>
        </div>
      </article>
      <DialogContent className="project-dialog" data-lenis-prevent>
        <div className="project-dialog-heading">
          <DialogTitle>{project.title}</DialogTitle>
        </div>
        <div className="project-story" data-lenis-prevent>
          <ProjectImage project={project} full />
          <div className="project-story-copy">
            <div className="project-kicker">
              {project.tags.join(" / ")}
              {project.period && <time>{project.period}</time>}
            </div>
            <DialogDescription>{project.description}</DialogDescription>
            {project.role && (
              <>
                <h4>My role</h4>
                <p>{project.role}</p>
              </>
            )}
            {project.features.length > 0 && (
              <>
                <h4>Key features</h4>
                <ul className="project-features">
                  {project.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </>
            )}
            {project.challenge && (
              <>
                <h4>Engineering challenge</h4>
                <p>{project.challenge}</p>
              </>
            )}
            {project.stack.length > 0 && (
              <>
                <h4>Tech stack</h4>
                <Stack stack={project.stack} />
              </>
            )}
          </div>
        </div>
        <div className="project-actions">
          <Links project={project} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function Projects() {
  const { projects } = usePortfolio();
  const featured = projects.filter((p) => p.featured);
  const tags = [...new Set(projects.flatMap((p) => p.tags))];
  const canFeature = featured.length > 0 && featured.length < projects.length;
  const [filter, changeFilter] = useState(() => {
    try {
      const saved = sessionStorage.getItem("portfolio-project-filter");
      if (saved && (saved === "all" || tags.some((tag) => saved === "tag:" + tag))) return saved;
    } catch {
      /* Use the default view. */
    }
    return canFeature ? "featured" : "all";
  });
  const setFilter = (value: string) => {
    changeFilter(value);
    try {
      sessionStorage.setItem("portfolio-project-filter", value);
    } catch {
      /* Keep the in-memory filter. */
    }
  };
  const category = filter.startsWith("tag:") ? filter.slice(4) : "";
  const ordered = [...featured, ...projects.filter((p) => !p.featured)];
  const visible = category
    ? ordered.filter((p) => p.tags.includes(category))
    : filter === "featured" && canFeature
      ? featured
      : ordered;

  return (
    <section id="projects" className="editorial-section" aria-labelledby="work-heading">
      <div className="editorial-heading">
        <div>
          <p className="eyebrow">01 / SELECTED WORK</p>
          <h2 id="work-heading">Projects</h2>
        </div>
        {projects.length > 0 && (
          <div className="project-filters" role="group" aria-label="Filter projects">
            {canFeature && (
              <button aria-pressed={filter === "featured"} onClick={() => setFilter("featured")}>
                Featured
              </button>
            )}
            <button aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
              All <span>{projects.length}</span>
            </button>
            {tags.length > 0 && (
              <label className={category ? "selected" : ""}>
                <SlidersHorizontal />
                {category || "Category"}
                <ChevronDown />
                <select
                  aria-label="Project category"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  {filter === "featured" && (
                    <option value="featured" disabled hidden>
                      Category
                    </option>
                  )}
                  <option value="all">All categories</option>
                  {tags.map((tag) => (
                    <option key={tag} value={"tag:" + tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        )}
      </div>
      {!projects.length && (
        <p className="text-center">
          No published projects yet.{" "}
          <a className="underline" href="#experience">
            Explore experience
          </a>
        </p>
      )}
      <p role="status" className="sr-only">
        {visible.length} projects shown
      </p>
      <div className="work-grid">
        {visible.map((project, index) => (
          <Work
            key={project.slug}
            project={project}
            lead={index === 0 && visible.length % 2 === 1}
          />
        ))}
      </div>
      {canFeature && filter === "featured" && (
        <button className="project-more" onClick={() => setFilter("all")}>
          Show all {projects.length} projects <ChevronDown size={17} />
        </button>
      )}
    </section>
  );
}
