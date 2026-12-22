import type { TransitionSettings } from "@/data/content";
import { prefersReducedMotion } from "./gsap-motion";

let active: ViewTransition | undefined;
let cycle = "";
let remaining: string[] = [];
let lastEffect = "";

function nextEffect({ effects, random }: TransitionSettings) {
  const key = [random, ...effects].join(",");
  if (key !== cycle) {
    cycle = key;
    remaining = [];
    lastEffect = "";
  }
  if (effects.length === 1) return effects[0]!;
  if (!random) {
    const index = effects.findIndex((effect) => effect === lastEffect);
    lastEffect = effects[(index + 1) % effects.length]!;
    return lastEffect;
  }
  if (!remaining.length) remaining = [...effects];
  // Exclude the previous effect even at the start of a fresh cycle.
  const choices = remaining.filter((effect) => effect !== lastEffect);
  lastEffect = choices[Math.floor(Math.random() * choices.length)]!;
  remaining.splice(remaining.indexOf(lastEffect), 1);
  return lastEffect;
}

export function revealTheme(
  change: () => void,
  settings: TransitionSettings,
  trigger?: HTMLElement,
) {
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
  root.style.setProperty("--theme-effect", "theme-" + nextEffect(settings));
  root.style.setProperty("--theme-duration", settings.seconds + "s");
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
    root.style.removeProperty("--theme-duration");
  };
  // A second click can skip the snapshots before the first transition is ready.
  transition.ready.catch(() => {});
  transition.finished.then(cleanup, cleanup);
}
