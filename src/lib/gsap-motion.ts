import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

let scroller: Lenis | null = null;
export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export function setSmoothScroller(value: Lenis | null) {
  scroller = value;
}
export function scrollToSection(id: string, immediate = false) {
  const target = document.getElementById(id);
  if (!target) {
    if (id === "hero")
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "instant" : "smooth" });
    return;
  }
  const instant = immediate || prefersReducedMotion();
  const phone = window.matchMedia("(width < 48rem)").matches;
  const header = phone ? document.querySelector<HTMLElement>(".mobile-header") : null;
  const headerHeight =
    header && getComputedStyle(header).position === "fixed" ? header.offsetHeight : 0;
  const inset =
    phone && target.classList.contains("editorial-section")
      ? headerHeight + 16 - parseFloat(getComputedStyle(target).paddingTop)
      : 88;
  if (scroller) {
    // A newly mounted view can be taller than Lenis's cached scroll limit.
    if (immediate) scroller.resize();
    scroller.scrollTo(target, {
      offset: -inset,
      immediate: instant,
      duration: phone ? 0.28 : 0.85,
    });
  } else
    window.scrollTo({
      top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - inset),
      behavior: instant ? "instant" : "smooth",
    });
}
export function navigatePortfolio(id: string) {
  window.dispatchEvent(new CustomEvent("portfolio:navigate", { detail: id }));
}
export { gsap, ScrollTrigger };
