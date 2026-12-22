import { useEffect, useRef } from "react";
import { usePortfolio } from "@/data/content";

export function Metrics() {
  const { stats } = usePortfolio();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = root.current;
    if (!strip) return;
    let visible = false;
    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (!visible) {
        stop?.();
        stop = undefined;
        return;
      }
      void import("../animations/metric-solids")
        .then(({ animateSolids }) => {
          if (visible && !stop) stop = animateSolids(strip);
        })
        .catch(() => {
          /* The numbers remain readable without decoration. */
        });
    });
    observer.observe(strip);
    return () => {
      visible = false;
      observer.disconnect();
      stop?.();
    };
  }, [stats]);
  if (!stats.length) return null;
  return (
    <div className="proof-strip" ref={root} role="list" aria-label="Portfolio metrics">
      {stats.map(({ value, label }, index) => (
        <div key={label + index} role="listitem">
          <canvas width="144" height="144" aria-hidden="true" />
          <strong>{value}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
