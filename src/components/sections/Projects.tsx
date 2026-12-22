import { ProjectSymbol } from "@/components/animations/ProjectSymbol";
import { ChoiceMenu } from "@/components/ui/ChoiceMenu";
import { previewImage } from "@/lib/preview-image";
import { ProjectLayers } from "@/components/animations/ProjectLayers";
import { gsap, prefersReducedMotion } from "@/lib/gsap-motion";
import { useState, useRef, useLayoutEffect, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ChevronDown,
  Search,
  X,
  LayoutGrid,
  Github,
  Play,
  Star,
  CodeXml,
  Maximize2,
  Check,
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

function ProjectArt() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current!;
    const stage = element.parentElement!;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void import("../animations/project-art")
      .then(({ mountProjectArt }) => {
        if (!disposed) cleanup = mountProjectArt(stage, element, stage.closest(".project-story"));
      })
      .catch(() => {
        /* The project image works without the decorative layer. */
      });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);
  return (
    <canvas className="project-art" ref={canvas} width={960} height={540} aria-hidden="true" />
  );
}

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

function ProjectStory({ project }: { project: Project }) {
  const story = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const context = gsap.context(() => {
      gsap.from(".project-visual, .project-story-copy > *", {
        opacity: 0,
        y: 14,
        duration: 0.45,
        stagger: 0.045,
        ease: "power3.out",
      });
    }, story);
    return () => context.revert();
  }, []);
  return (
    <div
      ref={story}
      className="project-story"
      data-lenis-prevent
      tabIndex={0}
      aria-label="Project details"
    >
      <div className="story-layout">
        <div className="project-visual">
          <div className="project-showcase">
            <ProjectArt />
            <ProjectImage project={project} full />
          </div>
          <dl className="story-meta">
            {project.role && (
              <div>
                <dt>Role</dt>
                <dd>{project.role}</dd>
              </div>
            )}
            {project.period && (
              <div>
                <dt>Period</dt>
                <dd>{project.period}</dd>
              </div>
            )}
          </dl>
          <Stack stack={project.stack} />
        </div>
        <div className="project-story-copy">
          {project.tags.length > 0 && (
            <div className="project-kicker">{project.tags.join(" / ")}</div>
          )}
          {project.tagline && project.tagline !== project.description && <h3>{project.tagline}</h3>}
          <DialogDescription>{project.description}</DialogDescription>
          {project.features.length > 0 && (
            <section>
              <h4>Key features</h4>
              <ul className="project-features">
                {project.features.map((feature) => (
                  <li key={feature}>
                    <Check size={16} aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {project.challenge && (
            <section className="story-challenge">
              <h4>Engineering challenge</h4>
              <p>{project.challenge}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function Work({ project, lead }: { project: Project; lead: boolean }) {
  return (
    <Dialog>
      <article className={"work-item" + (lead ? " project-lead" : "")}>
        <DialogTrigger className="project-stage" aria-label={"View " + project.title + " details"}>
          <ProjectArt />
          <ProjectImage project={project} />
          <span className="stage-expand" aria-hidden>
            <Maximize2 size={16} />
          </span>
        </DialogTrigger>
        <div className="project-copy">
          <div className="project-kicker">
            {project.featured ? (
              <span>
                <Star size={12} fill="currentColor" />
                Featured
              </span>
            ) : (
              <span>{project.tags[0]}</span>
            )}
            <time>{project.period}</time>
          </div>
          <div className="project-title-line">
            <h3>{project.title}</h3>
            <ProjectSymbol visual={project.visual} name={project.slug + " " + project.title} />
          </div>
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
          <ProjectSymbol visual={project.visual} name={project.slug + " " + project.title} />
          <DialogTitle>{project.title}</DialogTitle>
        </div>
        <i className="story-progress" aria-hidden />
        <ProjectStory project={project} />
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
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const options = tags
    .map((tag) => ({
      value: "tag:" + tag,
      label: tag,
      count: projects.filter((p) => p.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  const shortcuts = options.filter((option) => option.count > 1).slice(0, 3);
  useLayoutEffect(() => {
    const element = toolbar.current;
    if (!element) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(element, {
        y: 16,
        opacity: 0,
        duration: 0.55,
        ease: "power3.out",
        scrollTrigger: { trigger: element, start: "top 95%", once: true },
      });
    });
    return () => media.revert();
  }, []);
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !toolbar.current || !grid.current) return;
    const active = toolbar.current.querySelector('[aria-pressed="true"],.selected');
    const context = gsap.context(() => {
      if (active) gsap.from(active, { scale: 0.94, duration: 0.36, ease: "back.out(2)" });
      gsap.from(grid.current, { y: 8, opacity: 0.65, duration: 0.32, ease: "power2.out" });
    });
    return () => context.revert();
  }, [filter]);
  const category = filter.startsWith("tag:") ? filter.slice(4) : "";
  const ordered = [...featured, ...projects.filter((p) => !p.featured)];
  const group = category
    ? ordered.filter((p) => p.tags.includes(category))
    : filter === "featured" && canFeature
      ? featured
      : ordered;
  const term = query.trim().toLowerCase();
  const visible = term
    ? group.filter((p) =>
        [p.title, p.tagline, p.description, ...p.tags, ...p.stack]
          .join(" ")
          .toLowerCase()
          .includes(term),
      )
    : group;

  return (
    <section id="projects" className="editorial-section" aria-labelledby="work-heading">
      <div className="editorial-heading">
        <div className="work-title">
          {projects.length > 0 && <ProjectLayers selection={filter} />}
          <div>
            <p className="eyebrow">01 / SELECTED WORK</p>
            <h2 id="work-heading">Projects</h2>
          </div>
        </div>
        {projects.length > 0 && (
          <div className="work-search">
            <Search size={18} aria-hidden />
            <input
              ref={search}
              aria-label="Search projects"
              placeholder="Search projects or tech"
              value={query}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
              }}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  search.current?.focus();
                }}
              >
                <X size={17} />
              </button>
            )}
          </div>
        )}
      </div>
      {projects.length > 0 && (
        <div ref={toolbar} className="project-filters" role="group" aria-label="Filter projects">
          {canFeature && (
            <button aria-pressed={filter === "featured"} onClick={() => setFilter("featured")}>
              <Star aria-hidden /> Featured <span>{featured.length}</span>
            </button>
          )}
          <button aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
            <LayoutGrid aria-hidden /> All <span>{projects.length}</span>
          </button>
          {shortcuts.map(({ value, label, count }) => (
            <button
              key={value}
              className="quick-filter"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label} <span>{count}</span>
            </button>
          ))}
          {tags.length > 0 && (
            <ChoiceMenu
              variant="category"
              label="Project category"
              value={filter === "featured" ? "" : filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All categories", count: projects.length },
                ...options,
              ]}
            />
          )}
        </div>
      )}
      {!projects.length && (
        <p className="text-center">
          No published projects yet.{" "}
          <a className="underline" href="#experience">
            Explore experience
          </a>
        </p>
      )}
      <p role="status" className={term ? "work-results" : "sr-only"}>
        {visible.length} {visible.length === 1 ? "project" : "projects"}
        {term
          ? " found" + (filter === "featured" ? " in Featured" : category ? " in " + category : "")
          : " shown"}
      </p>
      {term && !visible.length && (
        <button
          className="project-more"
          onClick={() => {
            setQuery("");
            setFilter("all");
            search.current?.focus();
          }}
        >
          Clear all filters
        </button>
      )}
      <div ref={grid} className="work-grid">
        {visible.map((project, index) => (
          <Work
            key={project.slug}
            project={project}
            lead={index === 0 && visible.length % 2 === 1}
          />
        ))}
      </div>
      {canFeature && filter === "featured" && !term && (
        <button className="project-more" onClick={() => setFilter("all")}>
          Show all {projects.length} projects <ChevronDown size={17} />
        </button>
      )}
    </section>
  );
}
