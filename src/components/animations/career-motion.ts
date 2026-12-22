import { Group, Mesh, MeshStandardMaterial } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { gsap } from "@/lib/gsap-motion";
import { mountEmblem } from "./emblem";

function briefcase(state: { progress: number; focus: number }) {
  const group = new Group();
  const lid = new Group();
  group.add(lid);
  lid.position.set(0, 0.28, -0.37);
  const materials = [0x0ec388, 0x035144, 0xb2ffde, 0x102e29, 0xe6fff4].map(
    (color) => new MeshStandardMaterial({ color, metalness: 0.32, roughness: 0.3 }),
  );
  function box(
    parent: Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    r = 0.045,
  ) {
    const mesh = new Mesh(new RoundedBoxGeometry(w, h, d, 3, r), materials[color]!);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  box(group, 0, -0.4, 0, 2.86, 1.42, 0.84, 1, 0.14);
  box(group, 0, -0.37, 0.31, 2.86, 1.37, 0.31, 0, 0.1);
  box(group, 0, 0.29, 0, 2.63, 0.06, 0.67, 3);
  const paper = box(group, 0, 0.3, 0.01, 2.1, 0.46, 0.07, 4);
  const paperLine = box(group, -0.24, 0.39, 0.05, 1.2, 0.04, 0.02, 1);
  box(lid, 0, 0.17, 0.37, 2.88, 0.58, 0.88, 0, 0.13);
  box(lid, 0, -0.01, 0.79, 2.8, 0.48, 0.13, 1, 0.06);
  box(lid, 0, 0.87, 0.36, 1.15, 0.19, 0.23, 1, 0.08);
  for (const side of [-1, 1]) {
    box(lid, side * 0.49, 0.65, 0.36, 0.18, 0.54, 0.23, 1);
    box(lid, side * 0.49, 0.47, 0.36, 0.3, 0.1, 0.32, 2);
    box(lid, side * 0.89, -0.15, 0.9, 0.29, 0.46, 0.13, 2, 0.065);
    box(lid, side * 0.89, -0.2, 0.98, 0.15, 0.1, 0.04, 1);
    box(group, side * 0.98, -1.1, 0, 0.3, 0.1, 0.62, 3);
  }
  box(group, 0, -0.61, 0.48, 0.53, 0.23, 0.06, 1);
  box(group, 0, -0.61, 0.52, 0.34, 0.05, 0.03, 2);
  return {
    group,
    update: (turn: number, accent: number) => {
      const open = 0.54 * state.progress + 0.16 * state.focus + 0.2 * accent;
      lid.rotation.x = -open;
      paper.position.y = 0.1 + open * 0.72;
      paperLine.position.y = paper.position.y + 0.1;
      group.rotation.y += state.progress * 0.6 + state.focus * 0.23;
    },
    dispose: () => {
      group.traverse((part) => {
        if (part instanceof Mesh) part.geometry.dispose();
      });
      materials.forEach((material) => material.dispose());
    },
  };
}

export function animateCareer(section: HTMLElement) {
  const list = section.querySelector<HTMLElement>(".experience-list")!;
  const rows = Array.from(list.querySelectorAll<HTMLElement>(".experience-row"));
  const state = { progress: 0, focus: 0 };
  let draw = () => {};
  const stop = mountEmblem(section, () => briefcase(state), {
    pitch: 0.2,
    roll: -0.06,
    yaw: -0.42,
    range: 0.12,
    onReady: (render) => {
      draw = render;
    },
  });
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
  return () => {
    media.revert();
    stop?.();
  };
}
