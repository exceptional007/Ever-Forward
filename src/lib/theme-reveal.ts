import { gsap, prefersReducedMotion } from "./gsap-motion";

type Frame = (progress: number) => string;
type Geometry = { width: number; height: number; x: number; y: number; radius: number };
type Pattern = (box: Geometry) => Frame;
const clamp = gsap.utils.clamp(0, 1);
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;

// Only the wavefront needs individual dots. A solid disc fills the interior.
const halftone: Pattern = ({ width, height, x, y, radius }) => {
  const pitch = Math.max(12, Math.round(Math.sqrt((width * height) / 5000)));
  const band = pitch * 13;
  const dots: { i: number; j: number; d: number }[] = [];
  for (let j = 0; j <= height + pitch; j += pitch) {
    for (let i = 0; i <= width + pitch; i += pitch)
      dots.push({ i, j, d: Math.hypot(i - x, j - y) });
  }
  return (p) => {
    const edge = p * (radius + band + pitch);
    const core = edge - band;
    let path = core > 0 ? circle(x, y, Math.round(core)) : "";
    for (const { i, j, d } of dots) {
      if (d >= edge || d < core - pitch) continue;
      const r = Math.round(clamp((edge - d) / band) * pitch * 0.74 * 10) / 10;
      if (r > 0) path += circle(i, j, r);
    }
    return path;
  };
};

const scanlines: Pattern = ({ width, height }) => {
  const lines: { y: number; h: number; start: number; reverse: boolean }[] = [];
  for (let y = 0; y < height;) {
    const h = gsap.utils.random(5, 26, 1);
    lines.push({ y, h, start: Math.random() * 0.52, reverse: Math.random() < 0.5 });
    y += h;
  }
  return (p) =>
    lines
      .map(({ y, h, start, reverse }) => {
        const w = Math.ceil((width / 7) * Math.floor(7 * clamp((p - start) / 0.48)));
        return w ? rect(reverse ? width - w : 0, y, w, h + 1) : "";
      })
      .join("");
};

const mosaic: Pattern = ({ width, height, x, y, radius }) => {
  const size = Math.max(32, Math.ceil(Math.sqrt((width * height) / 720)));
  const tiles: { i: number; j: number; start: number }[] = [];
  for (let j = 0; j < height; j += size) {
    for (let i = 0; i < width; i += size) {
      tiles.push({
        i,
        j,
        start: (0.46 * Math.hypot(i - x, j - y)) / radius + Math.random() * 0.26,
      });
    }
  }
  return (p) =>
    tiles
      .map(({ i, j, start }) => {
        const side = Math.round((size + 1) * clamp((p - start) / 0.28));
        const inset = Math.floor((size - side) / 2);
        return side ? rect(i + inset, j + inset, side, side) : "";
      })
      .join("");
};

const shutters: Pattern = ({ width, height }) => {
  const w = Math.ceil(width / Math.max(8, Math.round(width / 68)));
  return (p) => {
    let path = "";
    for (let i = 0; i < width; i += w) {
      const h = Math.ceil(height * clamp((p - (0.42 * i) / width) / 0.58));
      if (h) path += rect(i, (i / w) % 2 ? height - h : 0, w + 1, h);
    }
    return path;
  };
};

const ripple: Pattern =
  ({ x, y, radius }) =>
  (p) => {
    const edge = p * (radius + 122);
    const inner = Math.round(Math.max(0, edge - 120));
    let path = inner ? circle(x, y, inner) : "";
    for (let i = 0; i < 4; i++) {
      const r = Math.round(edge - i * 30);
      if (r <= 0) continue;
      // Opposite winding cuts the center out of each ring.
      const hole = r - 4 - i * 6;
      path += circle(x, y, r);
      if (hole > 0)
        path += `M${x - hole} ${y}a${hole} ${hole} 0 1 0 ${2 * hole} 0a${hole} ${hole} 0 1 0 ${-2 * hole} 0Z`;
    }
    return path;
  };

const patterns = [halftone, scanlines, mosaic, shutters, ripple];
let queue: Pattern[] = [];
let previous: Pattern | undefined;
function nextPattern() {
  if (!queue.length) {
    queue = gsap.utils.shuffle([...patterns]);
    if (queue.at(-1) === previous) queue.reverse();
  }
  previous = queue.pop()!;
  return previous;
}

let active: ViewTransition | undefined;
export function revealTheme(change: () => void, trigger?: HTMLElement) {
  if (
    !document.startViewTransition ||
    prefersReducedMotion() ||
    !CSS.supports("clip-path", 'path("M0 0H1V1Z")')
  ) {
    change();
    return;
  }
  const root = document.documentElement;
  const width = window.innerWidth,
    height = window.innerHeight;
  const bounds = trigger?.getBoundingClientRect();
  const x = Math.round(bounds ? bounds.left + bounds.width / 2 : width / 2);
  const y = Math.round(bounds ? bounds.top + bounds.height / 2 : height / 2);
  const radius = Math.ceil(Math.hypot(Math.max(x, width - x), Math.max(y, height - y)));
  const draw = nextPattern()({ width, height, x, y, radius });
  active?.skipTransition();
  root.classList.add("theme-revealing");
  root.style.removeProperty("--theme-clip");
  const transition = document.startViewTransition(change);
  active = transition;
  let tween: gsap.core.Tween | undefined;
  const state = { progress: 0 };
  transition.ready
    .then(() => {
      if (active !== transition) return;
      tween = gsap.to(state, {
        progress: 1,
        duration: window.matchMedia("(width < 48rem)").matches ? 0.28 : 0.86,
        ease: "power1.inOut",
        onUpdate: () => {
          if (active !== transition) return;
          const path = draw(state.progress);
          root.style.setProperty("--theme-clip", path ? `path("${path}")` : "inset(100%)");
        },
        onComplete: () => transition.skipTransition(),
      });
    })
    .catch(() => {
      /* Browser skipped the snapshots. The theme still changes. */
    });
  const cleanup = () => {
    tween?.kill();
    if (active !== transition) return;
    active = undefined;
    root.classList.remove("theme-revealing");
    root.style.removeProperty("--theme-clip");
  };
  transition.finished.then(cleanup, cleanup);
}
