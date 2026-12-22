import { matchModel, type Visual, type Artwork } from "@/data/project-visual";
import {
  Box3,
  Vector3,
  Sphere,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  SphereGeometry,
  TorusGeometry,
  WebGLRenderer,
  type BufferGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

function studio() {
  const surface = document.createElement("canvas");
  surface.width = surface.height = 176;
  const context = surface.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas: surface, context, alpha: true, antialias: true });
  const camera = new OrthographicCamera(-1.85, 1.85, 1.85, -1.85, 0.1, 15);
  camera.position.z = 7;
  const scene = new Scene();
  const key = new DirectionalLight(0xffffff, 3.2);
  key.position.set(-4, 5, 5);
  scene.add(key, new HemisphereLight(0xffffff, 0x65cfac, 1.8));
  const paints = [0x12c98c, 0x03564a, 0x91ffcc, 0xeffff9, 0x092e2c].map(
    (color) => new MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.28 }),
  );
  return { renderer, camera, scene, paints, users: 0 };
}
let shared: ReturnType<typeof studio>;
let releaseTimer: number | undefined;

function sculpt(project: string, paints: MeshStandardMaterial[]) {
  const group = new Group();
  const part = (geometry: BufferGeometry, color: number, x: number, y: number, z: number) => {
    const mesh = new Mesh(geometry, paints[color]!);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    r = 0.065,
  ) => part(new RoundedBoxGeometry(w, h, d, 2, r), c, x, y, z);
  const ball = (x: number, y: number, z: number, r: number, c: number) =>
    part(new SphereGeometry(r, 24, 16), c, x, y, z);
  const ring = (x: number, y: number, z: number, r: number, c: number, t = 0.1) =>
    part(new TorusGeometry(r, t, 12, 40), c, x, y, z);
  const disk = (x: number, y: number, z: number, r: number, c: number) => {
    part(new CylinderGeometry(r, r, 0.16, 40), c, x, y, z).rotation.x = Math.PI / 2;
  };
  const check = (x: number, y: number, z: number) => {
    box(x - 0.18, y - 0.1, z, 0.43, 0.15, 0.1, 2).rotation.z = -0.79;
    box(x + 0.15, y + 0.04, z, 0.76, 0.15, 0.1, 2).rotation.z = 0.82;
  };
  const sheet = () => {
    box(0, 0, 0, 2.12, 2.74, 0.36, 1, 0.16);
    box(0, -0.03, 0.2, 1.85, 2.39, 0.1, 3);
    box(0, 1.14, 0.3, 0.95, 0.38, 0.16, 0);
  };
  if (project === "calendar") {
    box(0, 0, 0, 2.62, 2.27, 0.4, 1, 0.17);
    box(0, -0.25, 0.23, 2.36, 1.53, 0.1, 3);
    for (const x of [-0.77, 0.77]) box(x, 1.03, 0.24, 0.22, 0.67, 0.26, 2);
    for (const x of [-0.78, -0.13, 0.52])
      for (const y of [0.15, -0.43]) box(x, y, 0.34, 0.36, 0.33, 0.08, 0);
    disk(0.81, -0.74, 0.52, 0.63, 0);
    check(0.81, -0.74, 0.65);
  } else if (project === "campus") {
    box(0, -0.99, 0, 2.9, 0.28, 1.1, 1);
    box(0, -0.76, 0, 2.56, 0.2, 0.87, 0);
    for (const x of [-1, -0.34, 0.34, 1])
      part(new CylinderGeometry(0.165, 0.18, 1.29, 16), 2, x, -0.08, 0);
    box(0, 0.58, 0, 2.8, 0.19, 0.95, 1);
    part(new CylinderGeometry(0, 1.93, 0.81, 4), 0, 0, 1.06, 0).rotation.y = Math.PI / 4;
    disk(0, 0.94, 1.01, 0.19, 3);
  } else if (project === "wallet") {
    box(0, -0.23, -0.22, 2.65, 1.92, 0.52, 1, 0.22);
    box(-0.27, 0.68, -0.05, 1.68, 0.98, 0.18, 2).rotation.z = 0.3;
    disk(0.61, 0.83, -0.04, 0.53, 0);
    ring(0.61, 0.83, 0.06, 0.39, 2, 0.055);
    box(0, -0.36, 0.28, 2.72, 1.68, 0.37, 0, 0.17);
    box(0.87, -0.31, 0.54, 1.04, 0.65, 0.22, 1, 0.16);
    ball(0.62, -0.31, 0.66, 0.13, 3);
  } else if (project === "quiz") {
    sheet();
    for (const y of [0.57, -0.03, -0.63]) {
      box(-0.56, y, 0.29, 0.3, 0.3, 0.09, 0);
      box(0.22, y, 0.29, 0.85, 0.13, 0.07, 1);
    }
    disk(0.76, -0.75, 0.47, 0.63, 0);
    check(0.76, -0.75, 0.6);
  } else if (project === "voice") {
    box(0, 0.48, 0, 1.12, 1.91, 1, 0, 0.48);
    for (let i = 0; i < 3; i++) box(0, 0.38 + i * 0.26, 0.5, 0.74, 0.095, 0.055, 1);
    part(new TorusGeometry(0.84, 0.105, 12, 36, Math.PI), 2, 0, 0.04, 0).rotation.z = Math.PI;
    for (const x of [-0.84, 0.84]) box(x, 0.21, 0, 0.2, 0.42, 0.2, 2);
    box(0, -1, 0, 0.23, 0.66, 0.23, 2);
    part(new CylinderGeometry(0.57, 0.68, 0.2, 32), 1, 0, -1.32, 0);
  } else if (project === "fraud") {
    sheet();
    for (let i = 0; i < 3; i++) box(-0.15, 0.68 - i * 0.33, 0.27, 1.24, 0.11, 0.08, 1);
    ring(0.26, -0.22, 0.49, 0.71, 0, 0.15);
    box(1.02, -1, 0.52, 0.33, 1.04, 0.33, 1, 0.11).rotation.z = 0.77;
    box(0.26, -0.05, 0.59, 0.16, 0.52, 0.1, 1);
    ball(0.26, -0.55, 0.59, 0.1, 1);
  } else if (project === "health") {
    box(0, 0.85, 0, 1.27, 0.96, 0.42, 1, 0.14);
    box(0, 0.93, 0.04, 0.86, 0.44, 0.49, 2);
    box(0, -0.19, 0, 2.77, 1.99, 0.94, 0, 0.22);
    box(0, -0.14, 0.5, 1.32, 0.39, 0.13, 3);
    box(0, -0.14, 0.51, 0.39, 1.31, 0.13, 3);
  } else if (project === "kanban") {
    box(0, 0, 0, 2.95, 2.32, 0.34, 1, 0.14);
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.9;
      box(x, 0.84, 0.24, 0.64, 0.14, 0.13, 2);
      for (let j = 0; j < [2, 1, 3][i]!; j++)
        box(x, 0.37 - j * 0.53, 0.26, 0.68, 0.41, 0.2, j % 2 ? 3 : 0);
    }
  } else if (project === "talent") {
    box(0, -0.13, 0, 2.22, 2.54, 0.34, 0, 0.17);
    box(0, 1.11, 0.17, 0.98, 0.56, 0.22, 1);
    ball(0, 0.38, 0.25, 0.37, 3);
    box(0, -0.23, 0.25, 1.21, 0.52, 0.31, 3, 0.15);
    for (const y of [-0.76, -1.04]) box(0, y, 0.23, 1.33, 0.11, 0.08, 1);
  } else if (project === "location") {
    part(new CylinderGeometry(0.84, 0.045, 1.49, 36), 0, 0, -0.61, 0);
    disk(0, 0.45, 0, 1, 0);
    ring(0, 0.45, 0, 0.84, 0, 0.18);
    disk(0, 0.45, 0.16, 0.71, 1);
    ball(0, 0.59, 0.27, 0.23, 2);
    box(0, 0.16, 0.26, 0.79, 0.32, 0.16, 2, 0.08);
    ring(0, -1.33, 0, 0.66, 2, 0.08).rotation.x = Math.PI / 2;
  } else {
    box(0, 0, 0, 2.85, 2.25, 0.42, 1);
    for (const side of [-1, 1])
      for (const d of [-1, 1])
        box(side * 0.8, d * 0.24, 0.3, 0.79, 0.16, 0.13, 2).rotation.z = -side * d * 0.74;
    box(0, 0, 0.3, 0.17, 1.35, 0.14, 0).rotation.z = -0.3;
  }
  return group;
}

// The gallery and open dialog share one GPU surface, including while filtering.
function assemble(art: Artwork, paints: MeshStandardMaterial[]) {
  const group = new Group();
  for (const [shape, x, y, z, w, h, d, angle, color] of art.parts) {
    const geometry =
      shape === "box"
        ? new RoundedBoxGeometry(1, 1, 1, 2, 0.09)
        : shape === "ball"
          ? new SphereGeometry(0.5, 24, 16)
          : shape === "ring"
            ? new TorusGeometry(0.4, 0.1, 12, 36)
            : new CylinderGeometry(shape === "cone" ? 0 : 0.5, 0.5, 1, 28);
    const mesh = new Mesh(geometry, paints[color]);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.rotation.z = (angle * Math.PI) / 180;
    group.add(mesh);
  }
  const bounds = new Box3().setFromObject(group);
  const center = bounds.getCenter(new Vector3());
  const scale = 1.53 / bounds.getBoundingSphere(new Sphere()).radius;
  for (const child of group.children) child.position.sub(center);
  group.scale.setScalar(scale);
  return group;
}

export function projectModel(canvas: HTMLCanvasElement, project: string, visual?: Visual) {
  const target = canvas.getContext("2d");
  const setup = (shared ??= studio());
  if (!target || !setup) return;
  window.clearTimeout(releaseTimer);
  setup.users++;
  const { scene, camera, renderer, paints } = setup;
  const palette = visual?.color ? paints.map((p) => p.clone()) : paints;
  if (visual?.color) {
    palette[0]!.color.set(visual.color);
    palette[1]!.color.copy(palette[0]!.color).multiplyScalar(0.22);
    palette[2]!.color.copy(palette[0]!.color).lerp(paints[3]!.color, 0.55);
  }
  const group =
    visual?.generated && !visual.model
      ? assemble(visual.generated, palette)
      : sculpt(visual?.model ?? matchModel(project), palette);
  return {
    draw(turn: number, lift: number) {
      group.rotation.set(
        0.17 + 0.09 * lift,
        ((visual?.angle ?? 0) * Math.PI) / 180 - 0.14 + turn * 0.46 + lift * 0.44,
        -0.06 + lift * 0.12,
      );
      group.position.y = lift * 0.1;
      scene.add(group);
      renderer.render(scene, camera);
      scene.remove(group);
      target.clearRect(0, 0, canvas.width, canvas.height);
      target.drawImage(renderer.domElement, 0, 0);
    },
    dispose() {
      group.children.forEach((m) => (m as Mesh).geometry.dispose());
      if (palette !== paints) palette.forEach((m) => m.dispose());
      if (--setup.users === 0) {
        // Keep the renderer alive through Studio slider changes and filter swaps.
        releaseTimer = window.setTimeout(() => {
          paints.forEach((m) => m.dispose());
          renderer.dispose();
          renderer.forceContextLoss();
          shared = undefined;
        }, 1200);
      }
    },
  };
}
