import { useEffect, useRef } from "react";
import { usePortfolio } from "@/data/content";
import { SkillIcon } from "@/components/common/SkillIcon";
import "./skills.css";

export function Skills() {
  const { skillGroups } = usePortfolio();
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = grid.current!;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        void import("../animations/stack-motion")
          .then(({ animateStack }) => {
            if (!disposed) cleanup = animateStack(root);
          })
          .catch(() => {
            /* Icons and labels work independently of the canvas. */
          });
      },
      { rootMargin: "450px" },
    );
    observer.observe(root);
    return () => {
      disposed = true;
      observer.disconnect();
      cleanup?.();
    };
  }, [skillGroups]);
  return (
    <section id="skills" className="editorial-section" aria-labelledby="skills-heading">
      <div className="editorial-heading">
        <div>
          <p className="eyebrow">03 / TOOLKIT</p>
          <h2 id="skills-heading">Tech stack</h2>
        </div>
      </div>
      <div className="stack-rows" ref={grid}>
        {skillGroups.map((group, index) => (
          <section
            className="stack-row"
            key={group.category}
            aria-labelledby={"stack-title-" + index}
          >
            <div className="stack-title">
              <div>
                <span aria-hidden="true">
                  {String(index + 1).padStart(2, "0")} /{" "}
                  {String(skillGroups.length).padStart(2, "0")}
                </span>
                <h3 id={"stack-title-" + index}>{group.category}</h3>
              </div>
              <canvas width="280" height="160" aria-hidden="true" />
            </div>
            <ul className="stack-tools">
              {group.items.map((item) => (
                <li key={item.name}>
                  <SkillIcon name={item.name} showLabel size="sm" />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
