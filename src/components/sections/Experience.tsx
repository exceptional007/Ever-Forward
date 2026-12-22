import { useEffect, useRef, useState } from "react";
import { Building2, ChevronDown, MapPin } from "lucide-react";
import { previewImage } from "@/lib/preview-image";
import { usePortfolio, type Content } from "@/data/content";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap-motion";
import "./experience.css";

type Job = Content["experiences"][number];

function Result({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(\b\d[\d,]*(?:\.\d+)?[%+]?)/g)
        .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}
    </>
  );
}

function Role({ job, index }: { job: Job; index: number }) {
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const hasMore = job.highlights.length > 1 || job.stack.length > 4;
  const toggle = () => {
    const element = panel.current;
    if (!element) return;
    setOpen(!open);
    gsap.killTweensOf(element);
    if (prefersReducedMotion()) {
      element.style.height = open ? "0px" : "auto";
      ScrollTrigger.refresh();
      return;
    }
    gsap.to(element, {
      height: open ? 0 : "auto",
      duration: 0.38,
      ease: "power3.inOut",
      onComplete: () => ScrollTrigger.refresh(),
    });
  };
  useEffect(() => {
    const el = panel.current;
    return () => {
      if (el) gsap.killTweensOf(el);
    };
  }, []);
  return (
    <article className="experience-row">
      <div className="career-card">
        <div className="career-company">
          <div className="career-logo">
            {job.logo && !failed ? (
              <img
                src={previewImage(job.logo)}
                alt=""
                width="42"
                height="42"
                loading="lazy"
                onError={() => setFailed(true)}
              />
            ) : (
              <Building2 size={22} />
            )}
          </div>
          <div>
            <p>{job.company}</p>
            {job.location && (
              <span>
                <MapPin size={13} aria-hidden />
                {job.location}
              </span>
            )}
          </div>
          {job.period && <span className="career-period">{job.period}</span>}
        </div>
        <h3>{job.role}</h3>
        {job.summary && <p className="career-summary">{job.summary}</p>}
        {job.highlights[0] && (
          <p className="career-result">
            <Result text={job.highlights[0]} />
          </p>
        )}
        {job.stack.length > 0 && (
          <ul className="career-tech" aria-label="Technologies">
            {job.stack.slice(0, 4).map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        )}
        {hasMore && (
          <>
            <button
              className="career-toggle"
              aria-label={(open ? "Show less" : "Show more") + " for " + job.role}
              aria-expanded={open}
              aria-controls={"career-more-" + index}
              onClick={toggle}
            >
              {open
                ? "Show less"
                : job.highlights.length > 1
                  ? "More about this role"
                  : "Full tech stack"}
              <ChevronDown size={17} aria-hidden />
            </button>
            <div
              className="career-panel"
              ref={panel}
              id={"career-more-" + index}
              aria-hidden={!open}
            >
              {job.stack.length > 4 && (
                <ul className="career-tech" aria-label="Additional technologies">
                  {job.stack.slice(4).map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              )}
              {job.highlights.length > 1 && (
                <ul className="career-highlights">
                  {job.highlights.slice(1).map((text) => (
                    <li key={text}>
                      <Result text={text} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </article>
  );
}

export function Experience() {
  const { experiences } = usePortfolio();
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = root.current!;
    let disposed = false;
    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        void import("../animations/career-motion")
          .then(({ animateCareer }) => {
            if (!disposed) stop = animateCareer(section);
          })
          .catch(() => {
            /* The timeline remains accessible without animation. */
          });
      },
      { rootMargin: "500px" },
    );
    observer.observe(section);
    return () => {
      disposed = true;
      observer.disconnect();
      stop?.();
    };
  }, [experiences]);
  return (
    <section
      id="experience"
      ref={root}
      className="editorial-section"
      aria-labelledby="experience-heading"
    >
      <div className="career-intro">
        <div className="editorial-heading">
          <div>
            <p className="eyebrow">02 / EXPERIENCE</p>
            <h2 id="experience-heading">Experience</h2>
          </div>
        </div>
        <canvas className="career-orbit" width="580" height="520" aria-hidden="true" />
      </div>
      <div className="experience-list">
        <div className="career-rail" aria-hidden>
          <i />
        </div>
        {experiences.map((job, index) => (
          <Role key={job.role + index} job={job} index={index} />
        ))}
      </div>
    </section>
  );
}
