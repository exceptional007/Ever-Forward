import {
  Group,
  Mesh,
  MeshStandardMaterial,
  TorusGeometry,
  SphereGeometry,
  type BufferGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mountEmblem } from "@/components/animations/emblem";
import { createRecognition } from "@/components/animations/recognition-art";
import { createAboutArt } from "@/components/animations/about-art";
import type { ArtKind } from "./studio-icons";

export function mountStudioArt(root: HTMLElement, kind: ArtKind) {
  if (kind === "education") return createAboutArt(root, "cap");
  if (kind === "achievements" || kind === "certifications")
    return createRecognition(root, kind === "achievements" ? "trophy" : "seal");
  return mountEmblem(
    root,
    () => {
      const group = new Group();
      const material = (color: number, metalness = 0.36) =>
        new MeshStandardMaterial({ color, metalness, roughness: 0.26 });
      const mint = material(0x38f5ac),
        deep = material(0x04745a),
        silver = material(0xc6ffef, 0.63),
        ink = material(0x06231f);
      function part(
        geometry: BufferGeometry,
        m: MeshStandardMaterial,
        x: number,
        y: number,
        z: number,
      ) {
        const shape = new Mesh(geometry, m);
        shape.position.set(x, y, z);
        group.add(shape);
        return shape;
      }
      const box = (
        w: number,
        h: number,
        d: number,
        m: MeshStandardMaterial,
        x = 0,
        y = 0,
        z = 0,
        r = 0.09,
      ) => part(new RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z);
      const ball = (r: number, m: MeshStandardMaterial, x: number, y: number, z: number) =>
        part(new SphereGeometry(r, 40, 24), m, x, y, z);
      switch (kind) {
        case "login":
          part(new TorusGeometry(0.62, 0.155, 32, 64, Math.PI), silver, 0, 0.59, 0);
          for (const x of [-0.62, 0.62]) box(0.31, 0.82, 0.31, silver, x, 0.25, 0, 0.155);
          box(2.18, 1.64, 0.88, deep, 0, -0.45, -0.09, 0.23);
          box(2.15, 1.61, 0.64, mint, 0, -0.45, 0.17, 0.21);
          ball(0.195, ink, 0, -0.33, 0.485).scale.z = 0.17;
          box(0.19, 0.42, 0.045, ink, 0, -0.565, 0.49);
          break;
        case "profile":
          box(2.78, 1.88, 0.24, deep);
          box(2.68, 1.78, 0.12, mint, 0, 0, 0.12);
          ball(0.305, ink, -0.64, 0.22, 0.21).scale.z = 0.4;
          box(0.95, 0.43, 0.16, ink, -0.64, -0.35, 0.22, 0.19);
          for (const [i, w] of [0.88, 0.67, 0.48].entries())
            box(w, 0.118, 0.1, deep, 0.12 + w / 2, 0.3 - i * 0.3, 0.2);
          break;
        case "showcase":
          for (const side of [-1, 1]) {
            box(1.4, 1.56, 0.17, deep, 0.82 * side, 0, -0.27).rotation.y = -0.4 * side;
          }
          box(1.82, 2.08, 0.2, mint, 0, 0, 0.1);
          box(1.48, 1.05, 0.1, ink, 0, 0.31, 0.22);
          ball(0.27, mint, 0, 0.31, 0.27);
          box(1.29, 0.1, 0.08, deep, -0.09, -0.48, 0.22);
          box(0.82, 0.1, 0.08, deep, -0.32, -0.73, 0.22);
          break;
        case "projects":
          box(2.56, 1.8, 0.23, deep, 0, 0, -0.31);
          box(1.14, 0.45, 0.22, deep, -0.71, 0.93, -0.31);
          box(2.22, 1.55, 0.12, silver, 0, 0.08, 0).rotation.z = 0.1;
          box(2.61, 1.52, 0.22, mint, 0, -0.24, 0.3).rotation.x = -0.23;
          box(0.59, 0.1, 0.04, ink, -0.73, 0.2, 0.51);
          break;
        case "skillGroups":
          for (const [i, m] of [deep, silver, mint].entries())
            box(1.95, 0.24, 1.95, m, 0, (i - 1) * 0.57).rotation.y = 0.45;
          break;
        case "experiences":
          box(1.05, 0.69, 0.22, silver, 0, 0.91);
          box(0.64, 0.34, 0.24, ink, 0, 0.9);
          box(2.72, 1.83, 0.76, deep);
          box(2.73, 1, 0.8, mint, 0, 0.43, 0.08);
          box(0.45, 0.48, 0.21, silver, 0, -0.06, 0.48);
          break;
        case "stats":
          for (const [i, m] of [deep, mint, silver].entries()) {
            const h = 0.82 + i * 0.74;
            box(0.64, h, 0.72, m, (i - 1) * 0.84, h / 2 - 1.12);
          }
      }
      return {
        group,
        dispose() {
          group.children.forEach((child) => (child as Mesh).geometry.dispose());
          [mint, deep, silver, ink].forEach((m) => m.dispose());
        },
      };
    },
    { pitch: kind === "skillGroups" ? 0.48 : 0.21, roll: -0.105, yaw: -0.45, range: 0.29 },
  );
}
