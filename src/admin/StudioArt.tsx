import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap-motion";
import { icons, type ArtKind } from "./studio-icons";

export function StudioArt({ kind }: { kind: ArtKind }) {
  const ref = useRef<HTMLDivElement>(null);
  const Icon = icons[kind];
  useLayoutEffect(() => {
    const art = ref.current!;
    const panel = art.parentElement!;
    const root = art.closest(".studio")!;
    let active = true;
    let dispose: (() => void) | undefined;
    import("./studio-art")
      .then(({ mountStudioArt }) => {
        if (active) dispose = mountStudioArt(panel, kind);
      })
      .catch(() => {
        /* Keep the static icon if WebGL or its bundle is unavailable. */
      });
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(panel.querySelectorAll("h1,.studio-art"), {
        y: 12,
        opacity: 0,
        duration: 0.52,
        stagger: 0.06,
        ease: "power3.out",
      });
      if (kind === "login") {
        gsap.from(root.querySelector(".gate-card"), { y: 14, duration: 0.55, ease: "power3.out" });
        gsap.to(art.querySelector("canvas"), {
          yPercent: -3,
          rotation: 3,
          duration: 3.4,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      }
      const hover = (e: Event) => {
        if (!(e.target instanceof Element) || !matchMedia("(hover:hover)").matches) return;
        const button = e.target.closest("button:enabled");
        if (!button || button.contains((e as PointerEvent).relatedTarget as Node | null)) return;
        gsap.to(button, {
          y: e.type === "pointerover" ? -2 : 0,
          duration: 0.24,
          overwrite: "auto",
          ease: "power2.out",
        });
      };
      root.addEventListener("pointerover", hover);
      root.addEventListener("pointerout", hover);
      return () => {
        root.removeEventListener("pointerover", hover);
        root.removeEventListener("pointerout", hover);
        gsap.killTweensOf(root.querySelectorAll("button"));
        gsap.set(root.querySelectorAll("button"), { clearProps: "transform" });
      };
    });
    return () => {
      active = false;
      dispose?.();
      media.revert();
    };
  }, [kind]);
  return (
    <div ref={ref} className="studio-art" aria-hidden="true">
      <i />
      <i />
      <canvas width={kind === "login" ? 640 : 320} height={kind === "login" ? 640 : 320} />
      <Icon />
    </div>
  );
}
