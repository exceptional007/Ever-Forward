import { gsap } from "@/lib/gsap-motion";
import { Euler, Quaternion, Vector3 } from "three";

export function mountProjectArt(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  scroller: HTMLElement | null,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const screen = stage.querySelector(".project-screen, .project-full");
  const pose = { x: 0, y: 0, scroll: 0, lift: 0 };
  const rotation = new Euler();
  const orientation = new Quaternion();
  const point = new Vector3();
  const orbit = Array.from({ length: 81 }, (_, i) => {
    const angle = (i * Math.PI) / 40;
    return new Vector3(Math.cos(angle), Math.sin(angle), 0);
  });
  const draw = () => {
    const { width, height } = canvas;
    const { x, y, scroll, lift } = pose;
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = "#70f5be";
    ctx.lineWidth = 1.4;
    for (let j = 0; j < 17; j++) {
      const offset = (j - 8) / 8;
      rotation.set(
        0.94 + offset * 0.2 + y * 0.18,
        0.3 + scroll * 0.45 + offset * 0.35,
        -0.45 + x * 0.17 + offset * 0.3,
        "ZXY",
      );
      orientation.setFromEuler(rotation);
      ctx.globalAlpha = 0.23 + lift * 0.13 - offset * 0.09;
      ctx.beginPath();
      for (const vertex of orbit) {
        point.copy(vertex).applyQuaternion(orientation);
        const perspective = 1 / (1 - point.z * 0.14);
        ctx.lineTo(
          width * (0.5 + point.x * 0.61 * perspective),
          height * (0.55 + point.y * 0.93 * perspective),
        );
      }
      ctx.stroke();
    }
  };
  draw();
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    if (!scroller) {
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: stage, start: "top bottom", end: "bottom top", scrub: 0.55 },
      });
      timeline.fromTo(pose, { scroll: -1 }, { scroll: 1, onUpdate: draw, ease: "none" });
      if (screen) timeline.fromTo(screen, { yPercent: 5 }, { yPercent: -2, ease: "none" }, 0);
      return undefined;
    } else {
      const progress = scroller.parentElement?.querySelector(".story-progress");
      const setProgress = progress ? gsap.quickSetter(progress, "scaleX") : undefined;
      const sync = () => {
        const range = scroller.scrollHeight - scroller.clientHeight;
        pose.scroll = range > 0 ? scroller.scrollTop / range : 0;
        setProgress?.(range > 0 ? pose.scroll : 1);
        draw();
      };
      const resize = new ResizeObserver(sync);
      resize.observe(scroller);
      if (scroller.firstElementChild) resize.observe(scroller.firstElementChild);
      scroller.addEventListener("scroll", sync, { passive: true });
      sync();
      return () => {
        resize.disconnect();
        scroller.removeEventListener("scroll", sync);
      };
    }
  });
  media.add("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)", () => {
    const move = (event?: PointerEvent) => {
      const box = stage.getBoundingClientRect();
      const x = event ? (2 * (event.clientX - box.left)) / box.width - 1 : 0;
      const y = event ? (2 * (event.clientY - box.top)) / box.height - 1 : 0;
      gsap.to(pose, {
        x,
        y,
        lift: event ? 1 : 0,
        duration: 0.55,
        ease: "power3.out",
        overwrite: "auto",
        onUpdate: draw,
      });
      if (screen)
        gsap.to(screen, {
          rotationX: -y * 5,
          rotationY: x * 6,
          scale: event ? 1.035 : 1,
          duration: 0.55,
          ease: "power3.out",
          overwrite: "auto",
        });
    };
    const reset = () => move();
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", reset);
    return () => {
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", reset);
      gsap.killTweensOf(pose, "x,y,lift");
      if (screen) {
        gsap.killTweensOf(screen, "rotationX,rotationY,scale");
        gsap.set(screen, { rotationX: 0, rotationY: 0, scale: 1 });
      }
      Object.assign(pose, { x: 0, y: 0, lift: 0 });
      draw();
    };
  });
  return () => media.revert();
}
