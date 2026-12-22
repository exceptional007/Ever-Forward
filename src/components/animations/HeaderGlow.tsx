import { useLayoutEffect, useRef } from "react";
import { useTheme } from "@/context/theme-context";
import { gsap } from "@/lib/gsap-motion";

export function HeaderGlow() {
  const { theme } = useTheme();
  const glow = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = glow.current;
    if (theme !== "dark" || !element) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const drift = gsap.fromTo(
        element,
        { xPercent: -18 },
        { xPercent: 18, duration: 14, repeat: -1, yoyo: true, ease: "sine.inOut" },
      );
      const observer = new IntersectionObserver(([entry]) => {
        drift.paused(!entry?.isIntersecting);
      });
      observer.observe(element);
      return () => observer.disconnect();
    });
    return () => media.revert();
  }, [theme]);

  if (theme !== "dark") return null;
  return (
    <div className="header-glow" aria-hidden>
      <div ref={glow} />
    </div>
  );
}
