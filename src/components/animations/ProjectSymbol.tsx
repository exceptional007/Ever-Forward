import type { Visual } from "@/data/project-visual";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap-motion";

export function ProjectSymbol({ name, visual }: { name: string; visual?: Visual | undefined }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const host = canvas.closest<HTMLElement>(".work-item,.project-dialog,.symbol-editor")!;
    const story = host.querySelector<HTMLElement>(".project-story");
    let disposed = false;
    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        void import("./project-model")
          .then(({ projectModel }) => {
            if (disposed) return;
            const model = projectModel(canvas, name, visual);
            if (!model) return;
            const pose = { turn: 0, lift: 0 };
            const draw = () => model.draw(pose.turn, pose.lift);
            draw();
            canvas.dataset["ready"] = "true";
            const media = gsap.matchMedia();
            media.add("(prefers-reduced-motion: no-preference)", () => {
              const sync = () => {
                if (!story) return;
                const range = story.scrollHeight - story.clientHeight;
                gsap.to(pose, {
                  turn: range ? (story.scrollTop / range) * 2 - 1 : 0,
                  duration: 0.4,
                  overwrite: "auto",
                  onUpdate: draw,
                });
              };
              if (story) {
                story.addEventListener("scroll", sync, { passive: true });
                sync();
              } else {
                gsap.fromTo(
                  pose,
                  { turn: -1 },
                  {
                    turn: 1,
                    ease: "none",
                    onUpdate: draw,
                    scrollTrigger: {
                      trigger: host,
                      start: "top bottom",
                      end: "bottom top",
                      scrub: 0.52,
                    },
                  },
                );
              }
              let release: gsap.core.Tween | undefined;
              const lift = (level: number) =>
                gsap.to(pose, {
                  lift: level,
                  duration: 0.48,
                  ease: "power3.out",
                  overwrite: "auto",
                  onUpdate: draw,
                });
              const enter = () => {
                release?.kill();
                lift(1);
              };
              const leave = (e: PointerEvent) => {
                if (e.pointerType === "touch") release = gsap.delayedCall(0.3, () => lift(0));
                else lift(0);
              };
              host.addEventListener("pointerenter", enter);
              host.addEventListener("pointerleave", leave);
              return () => {
                release?.kill();
                host.removeEventListener("pointerenter", enter);
                host.removeEventListener("pointerleave", leave);
                story?.removeEventListener("scroll", sync);
                gsap.killTweensOf(pose);
                model.draw(0, 0);
              };
            });
            stop = () => {
              media.revert();
              model.dispose();
              canvas.removeAttribute("data-ready");
            };
          })
          .catch(() => {
            /* The project title remains available without WebGL. */
          });
      },
      { rootMargin: "300px" },
    );
    observer.observe(host);
    return () => {
      disposed = true;
      observer.disconnect();
      stop?.();
    };
  }, [name, visual]);
  return (
    <canvas className="project-symbol" width="176" height="176" ref={ref} aria-hidden="true" />
  );
}
