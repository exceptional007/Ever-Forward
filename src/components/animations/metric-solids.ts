import {
  Group,
  Mesh,
  SphereGeometry,
  TorusGeometry,
  type MeshStandardMaterial,
  type BufferGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { animateCards } from "./card-renderer";

function metricModel(label: string, materials: MeshStandardMaterial[]) {
  const group = new Group();
  function add(geometry: BufferGeometry, color: number, x: number, y: number, z: number) {
    const mesh = new Mesh(geometry, materials[color]!);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  }
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    r = 0.055,
  ) => add(new RoundedBoxGeometry(w, h, d, 2, r), color, x, y, z);
  const ball = (x: number, y: number, z: number, r: number, color: number) =>
    add(new SphereGeometry(r, 24, 16), color, x, y, z);
  const check = (x: number, y: number, z: number) => {
    box(x - 0.19, y - 0.09, z, 0.42, 0.15, 0.1, 2).rotation.z = -0.79;
    box(x + 0.13, y + 0.02, z, 0.71, 0.15, 0.1, 2).rotation.z = 0.8;
  };
  if (/project|portfolio/i.test(label)) {
    box(0, 0, -0.31, 2.6, 1.82, 0.25, 1, 0.13);
    box(-0.7, 0.9, -0.31, 1.18, 0.5, 0.25, 1, 0.12);
    box(0, 0.04, -0.07, 2.23, 1.63, 0.1, 3);
    box(0, -0.09, 0.08, 2.34, 1.64, 0.1, 2);
    box(0, -0.25, 0.34, 2.68, 1.54, 0.23, 0, 0.11).rotation.x = -0.23;
    for (const side of [-1, 1])
      for (const dir of [-1, 1])
        box(side * 0.48, -0.18 + dir * 0.14, 0.52, 0.47, 0.115, 0.09, 1).rotation.z =
          -side * dir * 0.73;
    box(0, -0.18, 0.52, 0.12, 0.77, 0.09, 1).rotation.z = -0.3;
  } else if (/intern|experience|month|career/i.test(label)) {
    box(0, 0.87, 0, 1.21, 0.78, 0.33, 1, 0.14);
    box(0, 0.93, 0.03, 0.83, 0.31, 0.43, 2);
    box(0, -0.18, 0, 2.63, 1.85, 0.93, 0, 0.18);
    box(0, 0.37, 0.24, 2.65, 0.92, 0.63, 1, 0.14);
    for (const side of [-1, 1]) {
      box(side * 0.81, -0.03, 0.6, 0.3, 0.54, 0.15, 2);
      box(side * 0.81, -0.09, 0.69, 0.15, 0.1, 0.04, 1);
    }
    box(0, -0.58, 0.48, 0.61, 0.16, 0.08, 1);
  } else if (/user|people|client|community/i.test(label)) {
    for (const side of [-1, 1]) {
      ball(side * 0.88, 0.43, -0.22, 0.39, 2);
      ball(side * 0.86, -0.43, -0.24, 0.55, 1).scale.set(1, 0.93, 0.8);
    }
    ball(0, 0.64, 0.42, 0.5, 0);
    ball(0, -0.55, 0.41, 0.78, 0).scale.set(1.03, 0.78, 0.72);
    box(0, -0.47, 0.97, 0.44, 0.12, 0.07, 2);
  } else if (/leet|problem|code|test/i.test(label)) {
    box(0, 0, 0, 2.66, 2.14, 0.43, 0, 0.16);
    box(0, -0.13, 0.23, 2.44, 1.63, 0.09, 1, 0.08);
    for (let i = 0; i < 3; i++) ball(-0.99 + i * 0.26, 0.85, 0.22, 0.079, 3);
    for (const dir of [-1, 1])
      box(-0.69, 0.07 + dir * 0.17, 0.31, 0.56, 0.14, 0.1, 2).rotation.z = dir * 0.73;
    box(-0.02, -0.12, 0.31, 0.56, 0.15, 0.1, 3);
    ball(0.77, -0.65, 0.48, 0.59, 0).scale.z = 0.38;
    check(0.77, -0.65, 0.72);
  } else if (/language|country|countries/i.test(label)) {
    ball(0, 0, 0, 1.18, 1);
    for (let i = 0; i < 4; i++)
      add(new TorusGeometry(1.19, 0.044, 8, 48), 2, 0, 0, 0).rotation.y = (i * Math.PI) / 4;
    for (const y of [-0.6, 0, 0.6])
      add(new TorusGeometry(Math.sqrt(1.42 - y * y), 0.044, 8, 48), 0, 0, y, 0).rotation.x =
        Math.PI / 2;
  } else {
    for (let i = 0; i < 3; i++)
      box((i - 1) * 0.85, -0.65 + i * 0.31, 0, 0.66, 1 + i * 0.62, 0.8, i === 1 ? 1 : 0);
  }
  return group;
}

export function animateMetrics(strip: HTMLElement) {
  return animateCards(
    Array.from(strip.querySelectorAll<HTMLElement>("[data-metric]")),
    (card, materials) => metricModel(card.dataset["metric"] ?? "", materials),
  );
}
