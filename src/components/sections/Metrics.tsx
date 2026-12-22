import { useEffect, useRef } from "react";
import { usePortfolio } from "@/data/content";

export function Metrics() {
  const { stats } = usePortfolio();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = root.current;
    if (!strip) return;
    let disposed = false;
    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        void import("../animations/metric-solids")
          .then(({ animateMetrics }) => {
            if (!disposed) stop = animateMetrics(strip);
          })
          .catch(() => {
            /* The numbers remain readable without decoration. */
          });
      },
      { rootMargin: "250px" },
    );
    observer.observe(strip);
    return () => {
      disposed = true;
      observer.disconnect();
      stop?.();
    };
  }, [stats]);
  if (!stats.length) return null;
  return (
    <div className="proof-strip" ref={root} role="list" aria-label="Portfolio metrics">
      {stats.map(({ value, label }, index) => (
        <div key={label + index} role="listitem" data-metric={label}>
          <canvas width="144" height="144" aria-hidden="true" />
          <strong>{value}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
