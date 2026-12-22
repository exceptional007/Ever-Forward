import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
} from "three";
import { animateCards } from "./card-renderer";

function buildTool(category: string, materials: MeshStandardMaterial[]) {
  const group = new Group();
  const part = (geometry: BufferGeometry, color: number, x: number, y: number, z: number) => {
    const mesh = new Mesh(geometry, materials[color]!);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: number) =>
    part(new BoxGeometry(w, h, d), c, x, y, z);
  const ball = (x: number, y: number, z: number, r: number, c: number) =>
    part(new SphereGeometry(r, 20, 14), c, x, y, z);
  const line = (a: Vector3, b: Vector3, r: number, c: number) => {
    const middle = a.clone().lerp(b, 0.5);
    const mesh = part(
      new CylinderGeometry(r, r, a.distanceTo(b), 10),
      c,
      middle.x,
      middle.y,
      middle.z,
    );
    mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize());
  };
  if (/frontend|front.end|web design/i.test(category)) {
    box(0, 0, 0, 3, 2.17, 0.25, 1);
    box(0, -0.17, 0.15, 2.8, 1.63, 0.08, 3);
    for (let i = 0; i < 3; i++) ball(-1.23 + i * 0.22, 0.88, 0.16, 0.075, 2);
    box(-0.82, -0.16, 0.25, 0.81, 1.28, 0.13, 0);
    for (let i = 0; i < 3; i++) box(0.47, 0.26 - i * 0.4, 0.24, 1.42 - i * 0.16, 0.16, 0.1, 1);
  } else if (/backend|back.end|server/i.test(category)) {
    for (let i = -1; i <= 1; i++) {
      box(0, i * 0.81, 0, 2.72, 0.64, 1.28, 0);
      box(0, i * 0.81, 0.67, 2.58, 0.52, 0.1, 1);
      for (let j = 0; j < 3; j++) box(-1 + j * 0.21, i * 0.81, 0.75, 0.09, 0.28, 0.06, 2);
      ball(0.91, i * 0.81, 0.75, 0.13, 3);
    }
  } else if (/database|storage/i.test(category)) {
    for (let i = -1; i <= 1; i++) {
      part(new CylinderGeometry(1.12, 1.12, 0.63, 48), i === 0 ? 1 : 0, 0, i * 0.77, 0);
      part(new CylinderGeometry(1.12, 1.12, 0.08, 48), 2, 0, i * 0.77 + 0.31, 0);
      ball(0.31, i * 0.77, 1.075, 0.095, 3);
    }
  } else if (/cloud|devops/i.test(category)) {
    box(0, -0.27, 0, 2.14, 1.07, 0.82, 0);
    ball(-0.96, -0.1, 0, 0.71, 0);
    ball(0.96, -0.08, 0, 0.72, 0);
    ball(0, 0.34, 0, 0.99, 0);
    box(0, -0.25, 1, 0.18, 1.23, 0.14, 3);
    for (const side of [-1, 1])
      box(0.23 * side, 0.16, 1, 0.78, 0.18, 0.14, 3).rotation.z = -side * 0.78;
  } else if (/\bai\b|\bml\b|machine learning/i.test(category)) {
    const layers = [3, 4, 2].map((n, i) =>
      Array.from(
        { length: n },
        (_, j) => new Vector3((i - 1) * 1.29, (j - (n - 1) / 2) * 0.76, i === 1 ? 0.25 : 0),
      ),
    );
    layers.forEach((layer, i) =>
      layer.forEach((node) => {
        ball(node.x, node.y, node.z, 0.215, i === 1 ? 0 : 2);
        layers[i + 1]?.forEach((next) => line(node, next, 0.038, 0));
      }),
    );
  } else if (/tool|qa|test/i.test(category)) {
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      box(1.08 * Math.cos(angle), 1.08 * Math.sin(angle), 0, 0.58, 0.48, 0.42, 0).rotation.z =
        angle;
    }
    part(new TorusGeometry(0.85, 0.31, 14, 48), 0, 0, 0, 0);
    part(new CylinderGeometry(0.74, 0.74, 0.37, 40), 1, 0, 0, 0).rotation.x = Math.PI / 2;
    box(-0.27, -0.12, 0.29, 0.56, 0.17, 0.12, 2).rotation.z = -0.78;
    box(0.16, 0.06, 0.29, 1, 0.17, 0.12, 2).rotation.z = 0.82;
  } else {
    for (const side of [-1, 1])
      for (const dir of [-1, 1]) {
        box(side * 1.08, dir * 0.34, 0, 1.13, 0.24, 0.4, 0).rotation.z = -side * dir * 0.72;
      }
    box(0, 0, 0, 0.24, 2.26, 0.41, 2).rotation.z = -0.31;
  }
  return group;
}

export function animateStack(root: HTMLElement) {
  return animateCards(
    Array.from(root.querySelectorAll<HTMLElement>(".stack-row")),
    (row, materials) => buildTool(row.querySelector("h3")!.textContent ?? "", materials),
  );
}
