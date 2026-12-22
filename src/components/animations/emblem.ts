import {
  type Group,
  DirectionalLight,
  HemisphereLight,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { gsap } from "@/lib/gsap-motion";
export function mountEmblem(
  root: HTMLElement,
  build: () => {
    group: Group;
    update?: (turn: number, accent: number) => void;
    dispose: () => void;
  },
  {
    pitch,
    roll,
    direction = 1,
    yaw = 0,
    range = 0.59,
    onReady,
  }: {
    pitch: number;
    roll: number;
    direction?: number;
    yaw?: number;
    onReady?: (render: () => void) => void;
    range?: number;
  },
) {
  const canvas = root.querySelector("canvas")!;
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1.85, 1.85, 1.85, -1.85, 0.1, 15);
  camera.position.z = 6;
  const { group, update, dispose } = build();
  const key = new DirectionalLight(0xffffff, 3.1);
  key.position.set(-3, 5, 4);
  const rim = new DirectionalLight(0x9effda, 3.2);
  rim.position.set(4, 2, -2);
  scene.add(group, key, rim, new HemisphereLight(0xffffff, 0x83cdbd, 1.65));
  const pose = { turn: 0, accent: 0 };
  const draw = () => {
    group.rotation.set(
      pitch,
      yaw + pose.turn * range + pose.accent * 0.28,
      roll + pose.accent * 0.09,
    );
    group.position.y = pose.accent * 0.1;
    update?.(pose.turn, pose.accent);
    renderer.render(scene, camera);
  };
  const ready = () => {
    draw();
    canvas.dataset["ready"] = "true";
  };
  const lost = () => canvas.removeAttribute("data-ready");
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", ready);
  ready();
  onReady?.(draw);
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.fromTo(
      pose,
      { turn: -direction },
      {
        turn: direction,
        ease: "none",
        onUpdate: draw,
        scrollTrigger: { trigger: canvas, start: "top bottom", end: "bottom top", scrub: 0.6 },
      },
    );
    const animate = (accent: number) =>
      gsap.to(pose, {
        accent,
        overwrite: "auto",
        onUpdate: draw,
        duration: 0.55,
        ease: "power3.out",
      });
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "touch") animate(1);
    };
    const leave = () => animate(0);
    const pulse = () => {
      gsap.to(pose, {
        accent: pose.accent > 0.5 ? 0.35 : 1,
        duration: 0.28,
        repeat: 1,
        yoyo: true,
        overwrite: "auto",
        ease: "power2.inOut",
        onUpdate: draw,
      });
    };
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("click", pulse);
    return () => {
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("click", pulse);
      gsap.killTweensOf(pose);
      pose.turn = pose.accent = 0;
      draw();
    };
  });
  return () => {
    media.revert();
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", ready);
    lost();
    dispose();
    renderer.dispose();
  };
}
