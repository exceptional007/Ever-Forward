import {
  BoxGeometry,
  DodecahedronGeometry,
  EdgesGeometry,
  Euler,
  IcosahedronGeometry,
  OctahedronGeometry,
  Vector3,
} from "three";

// Project Three.js edges onto small transparent canvases without allocating a WebGL context per card.
export function animateSolids(strip: HTMLElement) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const shapes = [
    () => new BoxGeometry(1.2, 1.2, 1.2),
    () => new OctahedronGeometry(1.08),
    () => new IcosahedronGeometry(1),
    () => new DodecahedronGeometry(1),
  ];
  const solids = Array.from(strip.querySelectorAll("canvas"), (canvas, i) => {
    const geometry = shapes[i % shapes.length]!();
    const edges = new EdgesGeometry(geometry);
    const positions = edges.getAttribute("position");
    const vertices = Array.from({ length: positions.count }, (_, j) =>
      new Vector3().fromBufferAttribute(positions, j),
    );
    geometry.dispose();
    edges.dispose();
    return { ctx: canvas.getContext("2d"), vertices };
  });
  const rotation = new Euler();
  const a = new Vector3(),
    b = new Vector3();
  let frame = 0;
  function draw(now: number) {
    const t = reducedMotion.matches ? 0 : now * 0.00032;
    solids.forEach(({ ctx, vertices }, i) => {
      if (!ctx) return;
      rotation.set(
        0.55 + 0.4 * Math.sin(t + i),
        t * (1 + 0.08 * i) + 0.65 + i,
        0.18 * Math.cos(t + 2 * i),
      );
      ctx.clearRect(0, 0, 144, 144);
      ctx.strokeStyle = ctx.fillStyle = "#09c889";
      ctx.lineWidth = 3.1;
      for (let j = 0; j < vertices.length; j += 2) {
        a.copy(vertices[j]!).applyEuler(rotation);
        b.copy(vertices[j + 1]!).applyEuler(rotation);
        ctx.globalAlpha = 0.6 + 0.18 * (a.z + b.z);
        ctx.beginPath();
        ctx.moveTo(72 + a.x * 58, 72 + a.y * 58);
        ctx.lineTo(72 + b.x * 58, 72 + b.y * 58);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(72 + a.x * 58, 72 + a.y * 58, 3.4 + a.z, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);
    draw(performance.now());
  }
  reducedMotion.addEventListener("change", sync);
  sync();
  return () => {
    reducedMotion.removeEventListener("change", sync);
    cancelAnimationFrame(frame);
  };
}
