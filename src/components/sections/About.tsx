import { useEffect, useRef } from "react";
import { ArrowUpRight, GraduationCap, Laptop, MapPin } from "lucide-react";
import { usePortfolio } from "@/data/content";
import "./about.css";

function AboutArt({ kind }: { kind: "laptop" | "cap" }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const panel = ref.current!.parentElement!;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        void import("../animations/about-art")
          .then(({ createAboutArt }) => {
            if (!disposed) cleanup = createAboutArt(panel, kind);
          })
          .catch(() => {
            /* Retain the static symbol if 3D is unavailable. */
          });
      },
      { rootMargin: "400px" },
    );
    observer.observe(panel);
    return () => {
      disposed = true;
      observer.disconnect();
      cleanup?.();
    };
  }, [kind]);
  const Icon = kind === "laptop" ? Laptop : GraduationCap;
  return (
    <div ref={ref} aria-hidden="true" className="about-art">
      <canvas width="352" height="352" />
      <Icon size={48} />
    </div>
  );
}

export function About() {
  const { profile, education } = usePortfolio();
  return (
    <section id="about" className="editorial-section about-layout" aria-labelledby="about-heading">
      <div className="bio-panel">
        <AboutArt kind="laptop" />
        <p className="eyebrow">05A / PROFILE</p>
        <h2 id="about-heading">About me</h2>
        {profile.location && (
          <p className="bio-location">
            <MapPin size={15} aria-hidden />
            {profile.location}
          </p>
        )}
        <p className="bio-copy">{profile.longSummary || profile.summary}</p>
        {profile.focus && (
          <div className="bio-focus">
            <span>Current focus</span>
            {profile.focus.trim().toLowerCase() === "satniv" ? (
              <a href="https://satniv.com/" target="_blank" rel="noreferrer">
                Co-founder at Satniv <ArrowUpRight size={18} />
              </a>
            ) : (
              <p>{profile.focus}</p>
            )}
          </div>
        )}
      </div>
      {education.length > 0 && (
        <div className="study-panel" id="education">
          <AboutArt kind="cap" />
          <p className="eyebrow">05B / ACADEMICS</p>
          <h2>Education</h2>
          <div className="education-list">
            {education.map((entry, i) => {
              const score = entry.result.match(/^(\d+(?:\.\d+)?%)(.*)$/);
              return (
                <div key={entry.school + i}>
                  <span className="study-period">{entry.period}</span>
                  <h3>{entry.school}</h3>
                  <p>{entry.degree}</p>
                  {entry.result && (
                    <p className="study-result">
                      <strong>{score?.[1] ?? entry.result}</strong>
                      {score?.[2]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
