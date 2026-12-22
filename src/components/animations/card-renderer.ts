import {
  DirectionalLight,
  type Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { gsap } from "@/lib/gsap-motion";
// Render each card on a shared surface, then snapshot it into the card's canvas.
export function animateCards(
  rows: HTMLElement[],
  build: (row: HTMLElement, materials: MeshStandardMaterial[]) => Group,
) {
  const first = rows[0]?.querySelector("canvas");
  if (!first) return;
  const { width, height } = first;
  const surface = document.createElement("canvas");
  surface.width = width;
  surface.height = height;
  const context = surface.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas: surface, context, alpha: true, antialias: true });
  const halfWidth = (1.7 * width) / height;
  const camera = new OrthographicCamera(-halfWidth, halfWidth, 1.7, -1.7, 0.1, 16);
  camera.position.z = 7;
  const scene = new Scene();
  const sun = new DirectionalLight(0xffffff, 3);
  sun.position.set(-3, 5, 5);
  scene.add(sun, new HemisphereLight(0xffffff, 0x59beaa, 1.8));
  const materials = [0x14c78a, 0x065448, 0x8bffcf, 0xf2fffb].map(
    (color) => new MeshStandardMaterial({ color, metalness: 0.25, roughness: 0.38 }),
  );
  const media = gsap.matchMedia();
  const groups = Array.from(rows, (row) => {
    const canvas = row.querySelector("canvas")!;
    const ctx = canvas.getContext("2d");
    const model = build(row, materials);
    const pose = { turn: 0, lift: 0 };
    function draw() {
      if (!ctx) return;
      model.rotation.set(
        0.22 + pose.lift * 0.13,
        -0.17 + pose.turn * 0.46 + pose.lift * 0.41,
        -0.06 + pose.lift * 0.12,
      );
      model.position.y = pose.lift * 0.14;
      scene.add(model);
      renderer.render(scene, camera);
      scene.remove(model);
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(surface, 0, 0);
    }
    draw();
    return { row, model, pose, draw };
  });
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const remove: Array<() => void> = [];
    for (const { row, pose, draw } of groups) {
      gsap.fromTo(
        pose,
        { turn: -1 },
        {
          turn: 1,
          ease: "none",
          onUpdate: draw,
          scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: 0.5 },
        },
      );
      let release: gsap.core.Tween | undefined;
      const animate = (lift: number) =>
        gsap.to(pose, {
          lift,
          onUpdate: draw,
          duration: 0.46,
          ease: "power3.out",
          overwrite: "auto",
        });
      const enter = () => {
        release?.kill();
        animate(1);
      };
      const leave = (event: PointerEvent) => {
        if (event.pointerType === "touch") release = gsap.delayedCall(0.3, () => animate(0));
        else animate(0);
      };
      row.addEventListener("pointerenter", enter);
      row.addEventListener("pointerleave", leave);
      remove.push(() => {
        release?.kill();
        row.removeEventListener("pointerenter", enter);
        row.removeEventListener("pointerleave", leave);
        gsap.killTweensOf(pose);
        pose.turn = pose.lift = 0;
        draw();
      });
    }
    return () => remove.forEach((fn) => fn());
  });
  return () => {
    media.revert();
    groups.forEach(({ model }) => model.children.forEach((m) => (m as Mesh).geometry.dispose()));
    materials.forEach((m) => m.dispose());
    renderer.dispose();
  };
}
