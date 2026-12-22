import { PerspectiveCamera, Vector3, Euler } from "three";
import { gsap } from "@/lib/gsap-motion";

const controls =
  'a,button,summary,[role="button"],[role="option"],[role="menuitem"],.cursor-pointer,[data-cursor="hover"]';
const native =
  'input,textarea,select,[contenteditable]:not([contenteditable="false"]),iframe,video,audio,[disabled],[data-native-cursor]';

export function mountOrbit(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return undefined;
  const html = document.documentElement;
  // Project a 3D orbit onto a tiny canvas without allocating another WebGL context.
  const camera = new PerspectiveCamera(46, 1, 0.1, 10);
  camera.position.z = 5;
  camera.updateMatrixWorld();
  const point = new Vector3();
  const tilt = new Euler();
  const pose = { x: 0, y: 0, hover: 0, phase: 0, press: 0 };
  let frame = 0;
  const draw = () => {
    if (!frame && !canvas.hidden) frame = requestAnimationFrame(render);
  };
  const render = () => {
    frame = 0;
    if (canvas.hidden) return;
    ctx.setTransform(2, 0, 0, 2, 80, 80);
    ctx.clearRect(-40, -40, 80, 80);
    const light = html.classList.contains("light");
    const radius = 0.82 + pose.hover * 0.45 - pose.press * 0.24;
    tilt.set(0.3 + pose.x, -0.25 + pose.y, pose.phase);
    const project = (angle: number) => {
      point
        .set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0)
        .applyEuler(tilt)
        .project(camera);
      return point.multiplyScalar(40);
    };
    ctx.strokeStyle = light ? "#006948" : "#63ffc0";
    ctx.lineWidth = 1.15;
    ctx.globalAlpha = 0.55 + 0.35 * pose.hover;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const p = project((Math.PI * 2 * i) / 64);
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    const p = project(-1.05 + pose.phase);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.1 + pose.hover * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fill();
  };
  const setX = gsap.quickSetter(canvas, "x", "px");
  const setY = gsap.quickSetter(canvas, "y", "px");
  const glideX = gsap.quickTo(canvas, "x", { duration: 0.18, ease: "power3.out" });
  const glideY = gsap.quickTo(canvas, "y", { duration: 0.18, ease: "power3.out" });
  const pitch = gsap.quickTo(pose, "x", { duration: 0.22, onUpdate: draw });
  const yaw = gsap.quickTo(pose, "y", { duration: 0.22, onUpdate: draw });
  const settle = gsap
    .delayedCall(0.065, () => {
      pitch(0);
      yaw(0);
    })
    .pause();
  let hovering = false;
  const hide = () => {
    html.classList.remove("orbit-active");
    canvas.hidden = true;
  };
  const move = (e: PointerEvent) => {
    const target = e.target;
    if (
      e.pointerType !== "mouse" ||
      !(target instanceof Element) ||
      target.closest(native) ||
      target === html
    )
      return hide();
    const first = canvas.hidden;
    if (first) {
      canvas.hidden = false;
      html.classList.add("orbit-active");
      glideX.tween.pause();
      glideY.tween.pause();
      setX(e.clientX);
      setY(e.clientY);
      draw();
    } else {
      glideX(e.clientX);
      glideY(e.clientY);
    }
    const interactive = !!target.closest(controls);
    if (interactive !== hovering) {
      hovering = interactive;
      gsap.to(pose, {
        hover: +interactive,
        phase: interactive ? Math.PI * 0.6 : 0,
        duration: 0.38,
        ease: "power3.out",
        overwrite: "auto",
        onUpdate: draw,
      });
    }
    if (!first && e.type === "pointermove") {
      pitch(gsap.utils.clamp(-0.95, 0.65, e.movementY * 0.038));
      yaw(gsap.utils.clamp(-0.65, 0.95, -e.movementX * 0.038));
      settle.restart(true);
    }
  };
  const press = (e: PointerEvent) => {
    if (canvas.hidden || e.pointerType !== "mouse") return;
    gsap.fromTo(
      pose,
      { press: 1 },
      { press: 0, duration: 0.42, ease: "back.out(2)", overwrite: "auto", onUpdate: draw },
    );
  };
  const leave = (e: PointerEvent) => {
    if (!e.relatedTarget) hide();
  };
  const theme = new MutationObserver(draw);
  theme.observe(html, { attributes: true, attributeFilter: ["class"] });
  const events = new AbortController();
  const options = { signal: events.signal, capture: true, passive: true };
  window.addEventListener("pointermove", move, options);
  window.addEventListener("pointerover", move, options);
  window.addEventListener("pointerout", leave, options);
  window.addEventListener("pointerdown", press, options);
  window.addEventListener("pointercancel", hide, options);
  window.addEventListener("blur", hide, { signal: events.signal });
  document.addEventListener("visibilitychange", hide, options);
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    theme.disconnect();
    settle.kill();
    gsap.killTweensOf([canvas, pose]);
    hide();
  };
}
