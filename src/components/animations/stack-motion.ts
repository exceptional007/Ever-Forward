import {
  BoxGeometry,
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
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
} from "three";
import { gsap } from "@/lib/gsap-motion";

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

// Share one drawing surface across all seven categories to keep GPU usage bounded.
export function animateStack(root: HTMLElement) {
  const surface = document.createElement("canvas");
  surface.width = 280;
  surface.height = 160;
  const context = surface.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas: surface, context, alpha: true, antialias: true });
  const camera = new OrthographicCamera(-2.98, 2.98, 1.7, -1.7, 0.1, 16);
  camera.position.z = 7;
  const scene = new Scene();
  const sun = new DirectionalLight(0xffffff, 3);
  sun.position.set(-3, 5, 5);
  scene.add(sun, new HemisphereLight(0xffffff, 0x59beaa, 1.8));
  const materials = [0x14c78a, 0x065448, 0x8bffcf, 0xf2fffb].map(
    (color) => new MeshStandardMaterial({ color, metalness: 0.25, roughness: 0.38 }),
  );
  const media = gsap.matchMedia();
  const groups = Array.from(root.querySelectorAll<HTMLElement>(".stack-row"), (row) => {
    const canvas = row.querySelector("canvas")!;
    const ctx = canvas.getContext("2d");
    const model = buildTool(row.querySelector("h3")!.textContent ?? "", materials);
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
      ctx.clearRect(0, 0, 280, 160);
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
