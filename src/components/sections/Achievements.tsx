import { useEffect, useRef, useState, useId } from "react";
import { Award, Plus, Trophy } from "lucide-react";
import { usePortfolio } from "@/data/content";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap-motion";
import "./recognition.css";

type Entry = { title: string; period: string; detail: string; award?: string; issuer?: string };

function Recognition({ item }: { item: Entry }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    const element = panel.current;
    return () => {
      if (element) gsap.killTweensOf(element);
    };
  }, []);
  const toggle = () => {
    const el = panel.current;
    if (!el) return;
    gsap.killTweensOf(el);
    setOpen(!open);
    if (prefersReducedMotion()) {
      el.style.height = open ? "0px" : "auto";
      ScrollTrigger.refresh();
    } else
      gsap.to(el, {
        height: open ? 0 : "auto",
        duration: 0.36,
        ease: "power2.inOut",
        onComplete: () => ScrollTrigger.refresh(),
      });
  };
  const label = (
    <span className="recognition-label">
      <span className="recognition-meta">
        <span>{item.award ?? item.issuer}</span>
        {item.period && <span>{item.period}</span>}
      </span>
      <span className="recognition-name">{item.title}</span>
    </span>
  );
  return (
    <li className="award-row">
      {item.detail ? (
        <>
          <button type="button" aria-expanded={open} aria-controls={id} onClick={toggle}>
            {label}
            <Plus size={18} aria-hidden />
          </button>
          <div ref={panel} id={id} className="recognition-detail" aria-hidden={!open}>
            <p>{item.detail}</p>
          </div>
        </>
      ) : (
        label
      )}
    </li>
  );
}

function Collection({
  title,
  items,
  kind,
}: {
  title: string;
  items: Entry[];
  kind: "trophy" | "seal";
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current!;
    let disposed = false;
    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        void import("../animations/recognition-art")
          .then(({ createRecognition }) => {
            if (!disposed) stop = createRecognition(element, kind);
          })
          .catch(() => {
            /* Keep the static icon when 3D rendering is unavailable. */
          });
      },
      { rootMargin: "400px" },
    );
    observer.observe(element);
    return () => {
      disposed = true;
      observer.disconnect();
      stop?.();
    };
  }, [kind]);
  const Icon = kind === "trophy" ? Trophy : Award;
  return (
    <div className="recognition-collection" ref={root}>
      <div className="recognition-banner">
        <div>
          <p className="eyebrow">{kind === "trophy" ? "04A / RECOGNITION" : "04B / CREDENTIALS"}</p>
          <h2 id={kind === "trophy" ? "awards-heading" : "certificates-heading"}>{title}</h2>
        </div>
        <div className="recognition-art" aria-hidden="true">
          <canvas width="288" height="288" />
          <Icon size={48} />
        </div>
      </div>
      <ul>
        {items.map((item, i) => (
          <Recognition key={item.title + i} item={item} />
        ))}
      </ul>
    </div>
  );
}

export function Achievements() {
  const { achievements, certifications } = usePortfolio();
  return (
    <section
      id="achievements"
      className="editorial-section"
      aria-label="Achievements and certifications"
    >
      {achievements.length > 0 && (
        <Collection title="Achievements" items={achievements} kind="trophy" />
      )}
      {certifications.length > 0 && (
        <Collection title="Certifications" items={certifications} kind="seal" />
      )}
    </section>
  );
}
