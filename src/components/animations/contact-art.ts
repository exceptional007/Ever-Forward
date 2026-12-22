import {
  BoxGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
} from "three";
import { mountEmblem } from "./emblem";

function build(kind: "letter" | "rocket") {
  const group = new Group();
  const materials = [0x0bb87a, 0x03624d, 0x9dffdc, 0xeffff8, 0x082e29].map(
    (color) => new MeshStandardMaterial({ color, metalness: 0.32, roughness: 0.33 }),
  );
  const add = (
    geometry: BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    parent = group,
  ) => {
    const mesh = new Mesh(geometry, materials[color]!);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const plate = (points: [number, number][], color: number, z: number) => {
    const shape = new Shape(points.map(([x, y]) => new Vector2(x, y)));
    return add(
      new ExtrudeGeometry(shape, {
        depth: 0.07,
        bevelSize: 0.025,
        bevelThickness: 0.025,
        bevelSegments: 3,
      }),
      color,
      0,
      0,
      z,
    );
  };
  const note = new Group();
  if (kind === "letter") {
    plate(
      [
        [-1.35, -1.04],
        [-1.35, 0.45],
        [0, 1.35],
        [1.35, 0.45],
        [1.35, -1.04],
      ],
      1,
      -0.25,
    );
    group.add(note);
    add(new BoxGeometry(2.18, 1.78, 0.06), 3, 0, 0, 0, note);
    for (const [i, w] of [1.12, 1.62, 1.4].entries())
      add(
        new BoxGeometry(w, 0.074, 0.03),
        i === 0 ? 1 : 0,
        -0.82 + w / 2,
        0.58 - i * 0.23,
        0.045,
        note,
      );
    plate(
      [
        [-1.35, 0.45],
        [0.05, -0.42],
        [-1.35, -1.04],
      ],
      0,
      0.12,
    );
    plate(
      [
        [1.35, 0.45],
        [-0.05, -0.42],
        [1.35, -1.04],
      ],
      0,
      0.12,
    );
    plate(
      [
        [-1.35, -1.04],
        [0, -0.18],
        [1.35, -1.04],
      ],
      1,
      0.21,
    );
    add(new TorusGeometry(0.216, 0.037, 12, 40), 2, 0, -0.34, 0.37);
    add(new CylinderGeometry(0.207, 0.207, 0.11, 36), 0, 0, -0.34, 0.36).rotation.x = Math.PI / 2;
    plate(
      [
        [-0.135, -0.335],
        [-0.1, -0.29],
        [-0.035, -0.35],
        [0.095, -0.22],
        [0.13, -0.265],
        [-0.035, -0.43],
      ],
      3,
      0.39,
    );
  } else {
    add(new CylinderGeometry(0.48, 0.55, 1.26, 32), 3, 0, 0, 0);
    add(new CylinderGeometry(0.045, 0.48, 0.88, 32), 0, 0, 1.07, 0);
    add(new TorusGeometry(0.26, 0.06, 12, 32), 1, 0, 0.15, 0.51);
    add(new CylinderGeometry(0.235, 0.235, 0.08, 32), 4, 0, 0.15, 0.52).rotation.x = Math.PI / 2;
    for (const side of [-1, 1])
      plate(
        [
          [side * 0.45, 0.05],
          [side * 0.93, -0.52],
          [side * 0.93, -0.98],
          [side * 0.42, -0.68],
        ],
        0,
        -0.05,
      );
    add(new CylinderGeometry(0.45, 0.36, 0.24, 24), 1, 0, -0.74, 0);
    add(new SphereGeometry(0.24, 24, 16), 2, 0, -1.12, 0).scale.y = 1.55;
  }
  return {
    group,
    update: (turn: number, accent: number) => {
      if (kind === "letter") note.position.y = 0.4 + turn * 0.23 + accent * 0.21;
      else group.position.y += accent * 0.18;
    },
    dispose: () => {
      group.traverse((part) => {
        if (part instanceof Mesh) part.geometry.dispose();
      });
      materials.forEach((m) => m.dispose());
    },
  };
}

export function createContactArt(root: HTMLElement, kind: "letter" | "rocket") {
  return mountEmblem(
    root,
    () => build(kind),
    kind === "letter"
      ? { pitch: 0.12, roll: -0.13, yaw: -0.06, range: 0.42 }
      : { pitch: 0.08, roll: -0.25, range: 0.36 },
  );
}
