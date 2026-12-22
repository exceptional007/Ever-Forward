import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  type BufferGeometry,
} from "three";
import { mountEmblem } from "./emblem";

function build(kind: "laptop" | "cap") {
  const group = new Group();
  const materials = [0x13ca8c, 0x05382f, 0xa2ffe0, 0x081c22].map(
    (color) => new MeshStandardMaterial({ color, metalness: 0.32, roughness: 0.32 }),
  );
  const add = (geometry: BufferGeometry, color: number, x: number, y: number, z: number) => {
    const mesh = new Mesh(geometry, materials[color]!);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number) =>
    add(new BoxGeometry(w, h, d), color, x, y, z);
  if (kind === "laptop") {
    box(2.62, 1.77, 0.15, 0, 0, 0.17, -0.63);
    box(2.47, 1.6, 0.06, 3, 0, 0.17, -0.54);
    box(2.72, 0.14, 1.69, 0, 0, -0.78, 0.14);
    box(2.68, 0.045, 1.67, 2, 0, -0.7, 0.14);
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 3; j++)
        box(0.19, 0.035, 0.16, 1, (i - 4.5) * 0.225, -0.66, j * 0.21 - 0.32);
    box(0.75, 0.025, 0.4, 0, 0, -0.67, 0.54);
    for (const side of [-1, 1])
      for (const dir of [-1, 1]) {
        box(0.49, 0.115, 0.07, 2, side * 0.58, 0.17 + dir * 0.145, -0.46).rotation.z =
          -side * dir * 0.72;
      }
    box(0.12, 0.86, 0.08, 0, 0, 0.17, -0.45).rotation.z = -0.29;
  } else {
    add(new CylinderGeometry(0.93, 0.81, 0.73, 48), 1, 0, -0.16, 0);
    add(new CylinderGeometry(0.84, 0.84, 0.075, 48), 0, 0, -0.5, 0);
    box(2.34, 0.14, 2.34, 0, 0, 0.32, 0).rotation.y = Math.PI / 4;
    box(2.28, 0.07, 2.28, 1, 0, 0.23, 0).rotation.y = Math.PI / 4;
    add(new SphereGeometry(0.105, 20, 12), 2, 0, 0.43, 0);
    box(1.41, 0.049, 0.05, 2, 0.666, 0.424, 0.224).rotation.y = -0.325;
    add(new CylinderGeometry(0.031, 0.031, 0.95, 12), 2, 1.33, -0.04, 0.45);
    add(new SphereGeometry(0.097, 20, 12), 2, 1.33, -0.51, 0.45);
    add(new CylinderGeometry(0.055, 0.145, 0.46, 16), 2, 1.33, -0.78, 0.45);
  }
  return {
    group,
    dispose: () => {
      group.children.forEach((child) => (child as Mesh).geometry.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

export function createAboutArt(root: HTMLElement, kind: "laptop" | "cap") {
  return mountEmblem(
    root,
    () => build(kind),
    kind === "laptop"
      ? { pitch: 0.37, roll: -0.06, yaw: -0.32, range: 0.32 }
      : { pitch: 0.39, roll: 0.1, direction: -1, range: 0.4 },
  );
}
