import { createEffectCycle } from "./effect-cycle";
import type { TransitionSettings } from "@/data/content";
import { prefersReducedMotion } from "./gsap-motion";

let active: ViewTransition | undefined;
const nextEffect = createEffectCycle<TransitionSettings["effects"][number]>();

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
