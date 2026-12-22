import {
  CatmullRomCurve3,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  Shape,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
} from "three";
import { gsap } from "@/lib/gsap-motion";

function buildSymbol(kind: "trophy" | "seal") {
  const group = new Group();
  const metal = (color: number) =>
    new MeshStandardMaterial({ color, metalness: 0.36, roughness: 0.29 });
  const jade = metal(0x08b77e),
    dark = metal(0x025f4e),
    mint = metal(0x8bffcf),
    pearl = metal(0xe1fff1);
  const add = (geometry: BufferGeometry, material: MeshStandardMaterial, x = 0, y = 0, z = 0) => {
    const part = new Mesh(geometry, material);
    part.position.set(x, y, z);
    group.add(part);
    return part;
  };
  const relief = (points: number[][], material: MeshStandardMaterial, z: number, depth = 0.08) => {
    const shape = new Shape(points.map(([x, y]) => new Vector2(x, y)));
    return add(
      new ExtrudeGeometry(shape, {
        depth,
        bevelSegments: 3,
        bevelThickness: 0.025,
        bevelSize: 0.022,
      }),
      material,
      0,
      0,
      z,
    );
  };
  if (kind === "trophy") {
    for (const side of [-1, 1]) {
      const curve = new CatmullRomCurve3(
        [
          [0.88, 0.96],
          [1.35, 1.01],
          [1.4, 0.67],
          [1.08, 0.17],
          [0.56, -0.08],
        ].map(([x, y]) => new Vector3(side * x!, y, 0)),
      );
      add(new TubeGeometry(curve, 40, 0.085, 12), mint);
    }
    const profile = [
      [0, -1.07],
      [0.59, -1.07],
      [0.58, -0.98],
      [0.27, -0.88],
      [0.16, -0.69],
      [0.16, -0.49],
      [0.25, -0.34],
      [0.52, -0.19],
      [0.76, 0.05],
      [0.92, 0.46],
      [1.01, 1.14],
      [0.91, 1.14],
      [0.82, 0.48],
      [0.65, 0.1],
      [0.4, -0.13],
      [0, -0.21],
    ];
    add(
      new LatheGeometry(
        profile.map(([x, y]) => new Vector2(x, y)),
        64,
      ),
      jade,
    );
    add(new TorusGeometry(1, 0.067, 12, 64), mint, 0, 1.14).rotation.x = Math.PI / 2;
    add(new CylinderGeometry(0.68, 0.77, 0.28, 48), dark, 0, -1.21);
    add(new CylinderGeometry(0.75, 0.77, 0.07, 48), mint, 0, -1.34);
    add(new CylinderGeometry(0.23, 0.23, 0.09, 32), mint, 0, -0.59);
    const star = Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5,
        r = i % 2 ? 0.15 : 0.33;
      return [Math.sin(a) * r, Math.cos(a) * r];
    });
    const emblem = relief(star, pearl, 0.94);
    emblem.position.y = 0.57;
    emblem.rotation.x = 0.2;
  } else {
    for (const side of [-1, 1]) {
      relief(
        [
          [0.05, -0.31],
          [0.64, -0.27],
          [1.04, -1.38],
          [0.63, -1.2],
          [0.39, -1.55],
        ].map(([x, y]) => [side * x!, y!]),
        dark,
        -0.17,
      );
    }
    const edge = Array.from({ length: 40 }, (_, i) => {
      const angle = (i * Math.PI) / 20,
        r = i % 2 ? 1 : 1.12;
      return [r * Math.sin(angle), r * Math.cos(angle) + 0.32];
    });
    relief(edge, jade, -0.17, 0.3);
    add(new TorusGeometry(0.88, 0.065, 12, 64), mint, 0, 0.32, 0.16);
    add(new CylinderGeometry(0.79, 0.79, 0.1, 64), dark, 0, 0.32, 0.16).rotation.x = Math.PI / 2;
    relief(
      [
        [-0.51, 0.31],
        [-0.37, 0.46],
        [-0.12, 0.22],
        [0.39, 0.75],
        [0.53, 0.61],
        [-0.12, -0.07],
      ],
      pearl,
      0.23,
    );
  }
  return {
    group,
    dispose: () => {
      group.children.forEach((child) => (child as Mesh).geometry.dispose());
      [jade, dark, mint, pearl].forEach((m) => m.dispose());
    },
  };
}

export function createRecognition(root: HTMLElement, kind: "trophy" | "seal") {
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
  const { group, dispose } = buildSymbol(kind);
  const key = new DirectionalLight(0xffffff, 3.1);
  key.position.set(-3, 5, 4);
  const rim = new DirectionalLight(0x9effda, 3.2);
  rim.position.set(4, 2, -2);
  scene.add(group, key, rim, new HemisphereLight(0xffffff, 0x83cdbd, 1.65));
  const pose = { turn: 0, accent: 0 };
  const draw = () => {
    group.rotation.set(
      kind === "trophy" ? 0.17 : 0.04,
      pose.turn * 0.59 + pose.accent * 0.28,
      (kind === "seal" ? 0.1 : -0.08) + pose.accent * 0.09,
    );
    group.position.y = pose.accent * 0.1;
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
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.fromTo(
      pose,
      { turn: kind === "seal" ? 1 : -1 },
      {
        turn: kind === "seal" ? -1 : 1,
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
