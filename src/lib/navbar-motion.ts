import { gsap } from "./gsap-motion";
import type { NavEffect } from "@/data/content";

function revealMask(effect: NavEffect, page: HTMLElement, viewport?: HTMLElement) {
  if (effect === "fade") return {};
  if (effect === "iris") {
    const { width, top } = page.getBoundingClientRect();
    const height = viewport?.clientHeight ?? window.innerHeight;
    const center = " at 50% " + (height / 2 - (viewport ? 0 : top)) + "px)";
    return {
      from: "circle(0px" + center,
      to: "circle(" + Math.ceil(Math.hypot(width, height) / 2) + "px" + center,
    };
  }
  const from = {
    left: "inset(0% 100% 0% 0%)",
    right: "inset(0% 0% 0% 100%)",
    curtains: "inset(0% 50% 0% 50%)",
  };
  return { from: from[effect], to: "inset(0% 0% 0% 0%)" };
}

export function fadeNavbarPage(page: HTMLElement, seconds: number, onComplete: () => void) {
  return gsap.to(page, { opacity: 0, duration: seconds / 3, ease: "power1.inOut", onComplete });
}

export function revealNavbarPage(
  page: HTMLElement,
  effect: NavEffect,
  seconds: number,
  viewport?: HTMLElement,
) {
  const mask = revealMask(effect, page, viewport);
  return gsap.fromTo(
    page,
    { opacity: 0, ...(mask.from ? { clipPath: mask.from } : {}) },
    {
      opacity: 1,
      ...(mask.to ? { clipPath: mask.to } : {}),
      duration: (seconds * 2) / 3,
      ease: "power2.out",
      clearProps: "opacity,clipPath",
    },
  );
}
