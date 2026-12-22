import { prefersReducedMotion } from "./gsap-motion";

let active: ViewTransition | undefined;
const effects = ["reveal", "diagonal", "curtains", "tide", "diamond", "zoom"];
let remaining: string[] = [];
let lastEffect = "";

function nextEffect() {
  if (!remaining.length) remaining = [...effects];
  // Exclude the previous effect even at the start of a fresh cycle.
  const choices = remaining.filter((effect) => effect !== lastEffect);
  lastEffect = choices[Math.floor(Math.random() * choices.length)]!;
  remaining.splice(remaining.indexOf(lastEffect), 1);
  return lastEffect;
}

export function revealTheme(change: () => void, trigger?: HTMLElement) {
  active?.skipTransition();
  if (!document.startViewTransition || prefersReducedMotion()) {
    change();
    return;
  }

  const root = document.documentElement;
  const bounds = trigger?.getBoundingClientRect();
  const x = bounds ? bounds.left + bounds.width / 2 : window.innerWidth / 2;
  const y = bounds ? bounds.top + bounds.height / 2 : window.innerHeight / 2;
  root.style.setProperty("--theme-origin", `${x}px ${y}px`);
  const radius = Math.ceil(
    Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)),
  );
  root.style.setProperty("--theme-radius", radius + "px");
  root.style.setProperty("--theme-effect", "theme-" + nextEffect());
  root.classList.add("theme-revealing");
  const transition = document.startViewTransition(change);
  active = transition;
  const cleanup = () => {
    if (active !== transition) return;
    active = undefined;
    root.classList.remove("theme-revealing");
    root.style.removeProperty("--theme-origin");
    root.style.removeProperty("--theme-radius");
    root.style.removeProperty("--theme-effect");
  };
  // A second click can skip the snapshots before the first transition is ready.
  transition.ready.catch(() => {});
  transition.finished.then(cleanup, cleanup);
}
