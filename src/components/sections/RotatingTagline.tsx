import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap-motion";

const words = [
  "Innovative",
  "Smarter",
  "Advanced",
  "Adaptive",
  "Autonomous",
  "Next-Gen",
  "Cognitive",
  "Scalable",
  "Future-Ready",
  "Transformative",
  "Ingenious",
  "Purpose-Driven",
];

export function RotatingTagline() {
  const word = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = word.current!;
    const text = element.firstChild as Text;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      let remaining = words.slice(1);
      const advance = () => {
        if (!remaining.length) remaining = [...words];
        const choices = remaining.filter((value) => value !== text.data);
        const next = choices[Math.floor(Math.random() * choices.length)]!;
        remaining = remaining.filter((value) => value !== next);
        // Keep the same text node so changes don't trigger page-wide scroll measurements.
        text.data = next;
      };
      const cycle = gsap
        .timeline({ repeat: -1, paused: true })
        .to(element, { yPercent: -28, opacity: 0, duration: 0.2, ease: "power2.in" }, 2)
        .call(advance)
        .fromTo(
          element,
          { yPercent: 30 },
          { yPercent: 0, opacity: 1, duration: 0.35, ease: "power3.out", immediateRender: false },
        );
      const observer = new IntersectionObserver(([entry]) => {
        cycle.paused(!entry?.isIntersecting);
      });
      observer.observe(element.parentElement!);
      return () => {
        observer.disconnect();
        text.data = words[0]!;
      };
    });
    return () => media.revert();
  }, []);

  return (
    <>
      Building{" "}
      <span ref={word} className="hero-word">
        {words[0]}
      </span>{" "}
      Systems<span className="hero-period">.</span>
    </>
  );
}
