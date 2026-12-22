import { Euler, Quaternion, Vector3 } from "three";
import { gsap } from "@/lib/gsap-motion";

// Draw only the three visible faces. The rotation stays in the same octant.
function blocks(canvas: HTMLCanvasElement, count: number, index: number) {
  const ctx = canvas.getContext("2d");
  const columns = Math.max(1, Math.ceil(Math.sqrt(count)));
  const rows = Math.ceil(count / columns);
  const scale = Math.min(40, 172 / (columns + rows));
  const pose = { turn: 0, selected: -1, lift: 0 };
  const rotation = new Quaternion();
  const angles = new Euler();
  const point = new Vector3();
  const faces = [
    [0, 1, 3, 2],
    [0, 4, 6, 2],
    [2, 3, 7, 6],
  ];
  const vertices = Array.from(
    { length: 8 },
    (_, i) => new Vector3(i & 1 ? 0.44 : -0.44, i & 2 ? 0.44 : -0.44, i & 4 ? -0.44 : 0.44),
  );
  const projected = vertices.map(() => new Vector3());
  const cells = Array.from({ length: count }, (_, i) => ({
    i,
    x: (i % columns) - (columns - 1) / 2,
    z: Math.floor(i / columns) - (rows - 1) / 2,
  }));
  cells.sort((a, b) => a.z - a.x - (b.z - b.x));
  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, 280, 160);
    rotation.setFromEuler(angles.set(0.56, 0.73 + 0.24 * pose.turn + ((index % 3) - 1) * 0.09, 0));
    for (const cell of cells) {
      const selected = cell.i === pose.selected;
      const y = 0.16 * Math.sin(index + cell.i + pose.turn * 2) + (selected ? pose.lift : 0);
      point.set(cell.x, y, cell.z).applyQuaternion(rotation);
      vertices.forEach((v, i) => projected[i]!.copy(v).applyQuaternion(rotation).add(point));
      const colors = selected
        ? ["#00ba7d", "#069466", "#b6ffe4"]
        : ["#009369", "#065746", "#42e7ac"];
      faces.forEach((face, f) => {
        ctx.beginPath();
        for (const n of face) {
          const p = projected[n]!;
          ctx.lineTo(140 + p.x * scale, 90 - p.y * scale);
        }
        ctx.closePath();
        ctx.fillStyle = colors[f]!;
        ctx.fill();
        ctx.strokeStyle = "#89ffda88";
        ctx.lineWidth = 0.9;
        ctx.stroke();
      });
    }
  }
  draw();
  return { pose, draw };
}

export function animateStack(root: HTMLElement) {
  const media = gsap.matchMedia();
  const groups = Array.from(root.querySelectorAll<HTMLElement>(".stack-row"), (row, index) => {
    const items = Array.from(row.querySelectorAll("li"));
    const { pose, draw } = blocks(row.querySelector("canvas")!, items.length, index);
    return { row, items, pose, draw };
  });
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const remove: Array<() => void> = [];
    for (const { row, items, pose, draw } of groups) {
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
      items.forEach((item, i) => {
        let release: gsap.core.Tween | undefined;
        const activate = () => {
          release?.kill();
          pose.selected = i;
          gsap.to(pose, {
            lift: 0.66,
            onUpdate: draw,
            duration: 0.38,
            ease: "power3.out",
            overwrite: "auto",
          });
          gsap.to(item, { y: -3, duration: 0.32, ease: "power3.out", overwrite: true });
        };
        const reset = () => {
          gsap.to(item, { y: 0, duration: 0.3, overwrite: true });
          if (pose.selected !== i) return;
          gsap.to(pose, {
            lift: 0,
            duration: 0.32,
            onUpdate: draw,
            overwrite: "auto",
            onComplete: () => {
              pose.selected = -1;
              draw();
            },
          });
        };
        const leave = (event: PointerEvent) => {
          if (event.pointerType === "touch") release = gsap.delayedCall(0.32, reset);
          else reset();
        };
        item.addEventListener("pointerenter", activate);
        item.addEventListener("pointerleave", leave);
        remove.push(() => {
          item.removeEventListener("pointerenter", activate);
          item.removeEventListener("pointerleave", leave);
          release?.kill();
          gsap.killTweensOf(item);
          gsap.set(item, { clearProps: "transform" });
        });
      });
    }
    return () => {
      remove.forEach((fn) => fn());
      groups.forEach(({ pose, draw }) => {
        gsap.killTweensOf(pose);
        Object.assign(pose, { selected: -1, lift: 0, turn: 0 });
        draw();
      });
    };
  });
  return () => media.revert();
}
