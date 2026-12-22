import { Euler, Vector3 } from "three";
import { gsap } from "@/lib/gsap-motion";
export function createLayers(
  surface: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  turn: { current: () => void },
) {
  const media = gsap.matchMedia();
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([x, z]) => new Vector3(x, 0, z));
  const point = new Vector3();
  const rotation = new Euler();
  const state = { progress: 0.5, spin: 0 };
  function render() {
    ctx.clearRect(0, 0, 160, 160);
    for (let layer = -1; layer <= 1; layer++) {
      rotation.set(
        0.52,
        0.78 + state.spin + (state.progress - 0.5) * (0.84 + layer * 0.32),
        0,
        "XYZ",
      );
      ctx.beginPath();
      corners.forEach((corner, i) => {
        point.copy(corner);
        point.y = layer * (0.5 + state.progress * 0.35);
        point.applyEuler(rotation);
        const x = 80 + point.x * 51,
          y = 80 - point.y * 51;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = ["#008962", "#0ec48a", "#50efb6"][layer + 1]!;
      ctx.lineJoin = "round";
      ctx.lineWidth = 5;
      ctx.strokeStyle = ctx.fillStyle;
      ctx.stroke();
      ctx.fill();
    }
  }
  render();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.fromTo(
      state,
      { progress: 0 },
      {
        progress: 1,
        ease: "none",
        onUpdate: render,
        scrollTrigger: {
          trigger: surface,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.5,
        },
      },
    );
    turn.current = () => {
      gsap.to(state, {
        spin: (Math.round(state.spin / (Math.PI / 2) + 1) * Math.PI) / 2,
        duration: 0.68,
        ease: "power3.out",
        overwrite: "auto",
        onUpdate: render,
      });
    };
    return () => {
      turn.current = () => {};
      gsap.killTweensOf(state);
      state.progress = 0.5;
      state.spin = 0;
      render();
    };
  });
  return () => media.revert();
}
