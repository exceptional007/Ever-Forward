import { Euler, Quaternion, Vector3 } from "three";
import { gsap } from "@/lib/gsap-motion";

export function animateCareer(section: HTMLElement) {
  const canvas = section.querySelector<HTMLCanvasElement>(".career-orbit")!;
  const ctx = canvas.getContext("2d");
  const list = section.querySelector<HTMLElement>(".experience-list")!;
  const rows = Array.from(list.querySelectorAll<HTMLElement>(".experience-row"));
  const rotation = new Quaternion();
  const euler = new Euler();
  const point = new Vector3();
  const state = { progress: 0, focus: 0 };
  // Sample a trefoil knot with a narrow ribbon of parallel strands.
  const strands = Array.from({ length: 19 }, (_, i) =>
    Array.from({ length: 161 }, (_, j) => {
      const t = (j * Math.PI) / 80;
      const r = 1.8 + Math.cos(t * 3) * 0.75 + (i - 9) * 0.052;
      return new Vector3(
        r * Math.cos(t * 2),
        r * Math.sin(t * 2),
        Math.sin(t * 3) * 0.9 + (i - 9) * 0.03,
      );
    }),
  );
  const draw = () => {
    if (!ctx) return;
    const { progress, focus } = state;
    rotation.setFromEuler(
      euler.set(0.55 + progress * 1.55, progress * 2.8 + focus * 0.42, -0.7 + progress * 2.1),
    );
    ctx.clearRect(0, 0, 580, 520);
    ctx.strokeStyle = "#15d994";
    ctx.fillStyle = "#1ff4ae";
    ctx.lineWidth = 1.5;
    for (const [i, line] of strands.entries()) {
      ctx.beginPath();
      ctx.globalAlpha = 0.24 + 0.44 * (1 - Math.abs(i - 9) / 10);
      for (const vertex of line) {
        point.copy(vertex).applyQuaternion(rotation);
        const scale = 78 / (1 - point.z * 0.08);
        ctx.lineTo(290 + point.x * scale, 260 + point.y * scale);
      }
      ctx.stroke();
      if (i === 9) {
        point.copy(line[Math.round(progress * 160)]!).applyQuaternion(rotation);
        const scale = 78 / (1 - point.z * 0.08);
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(290 + point.x * scale, 260 + point.y * scale, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
  draw();
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: list, start: "top 78%", end: "bottom 35%", scrub: 0.55 },
    });
    timeline
      .to(state, { progress: 1, ease: "none", onUpdate: draw }, 0)
      .fromTo(list.querySelector(".career-rail i"), { scaleY: 0 }, { scaleY: 1, ease: "none" }, 0);
  });
  media.add("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)", () => {
    const handlers = rows.map((row) => {
      const card = row.querySelector<HTMLElement>(".career-card")!;
      const lift = (active: boolean) => {
        gsap.to(card, { y: active ? -4 : 0, duration: 0.4, overwrite: "auto", ease: "power3.out" });
        gsap.to(state, {
          focus: active ? 1 : 0,
          duration: 0.7,
          ease: "power2.out",
          onUpdate: draw,
          overwrite: "auto",
        });
      };
      const enter = () => lift(true),
        leave = () => lift(false);
      row.addEventListener("pointerenter", enter);
      row.addEventListener("pointerleave", leave);
      return () => {
        row.removeEventListener("pointerenter", enter);
        row.removeEventListener("pointerleave", leave);
        gsap.killTweensOf(card);
        gsap.set(card, { clearProps: "transform" });
      };
    });
    return () => {
      handlers.forEach((remove) => remove());
      gsap.killTweensOf(state, "focus");
    };
  });
  return () => media.revert();
}
