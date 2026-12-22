import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap, prefersReducedMotion, scrollToSection } from "@/lib/gsap-motion";

import { usePortfolio, type NavEffect } from "@/data/content";
import { createEffectCycle } from "@/lib/effect-cycle";

function revealMask(effect: NavEffect, page: HTMLElement) {
  if (effect === "fade") return {};
  if (effect === "iris") {
    const rect = page.getBoundingClientRect();
    const center = " at 50% " + (innerHeight / 2 - rect.top) + "px)";
    return {
      from: "circle(0px" + center,
      to: "circle(" + Math.ceil(Math.hypot(rect.width, innerHeight) / 2) + "px" + center,
    };
  }
  const from = {
    left: "inset(0% 100% 0% 0%)",
    right: "inset(0% 0% 0% 100%)",
    curtains: "inset(0% 50% 0% 50%)",
  };
  return { from: from[effect], to: "inset(0% 0% 0% 0%)" };
}

type View = "home" | "cv";
const destination = (id: string, effect: NavEffect = "fade", seconds = 0.54) => ({
  id,
  effect,
  seconds,
  view: (id === "cv" ? "cv" : "home") as View,
});
export function usePortfolioNavigation() {
  const {
    profile: { navbar },
  } = usePortfolio();
  const nextEffect = useMemo(() => createEffectCycle<NavEffect>(), []);
  const [route, setRoute] = useState(() => destination(location.hash.slice(1) || "hero"));
  const main = useRef<HTMLElement>(null);
  const fade = useRef<gsap.core.Tween | null>(null);
  const navigate = useCallback(
    (id: string, updateHistory = true) => {
      const page = main.current?.parentElement;
      const hash = id === "hero" ? "" : "#" + id;
      if (updateHistory && location.hash !== hash)
        history.pushState(null, "", location.pathname + location.search + hash);
      fade.current?.kill();
      const commit = () => setRoute(destination(id, nextEffect(navbar), navbar.seconds));
      if (!page || prefersReducedMotion()) commit();
      else
        fade.current = gsap.to(page, {
          opacity: 0,
          duration: navbar.seconds / 3,
          ease: "power1.inOut",
          onComplete: commit,
        });
    },
    [navbar, nextEffect],
  );
  useLayoutEffect(() => {
    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const fromHistory = () => navigate(location.hash.slice(1) || "hero", false);
    const fromMenu = (event: Event) => {
      if (event instanceof CustomEvent && typeof event.detail === "string") navigate(event.detail);
    };
    window.addEventListener("popstate", fromHistory);
    window.addEventListener("portfolio:navigate", fromMenu);
    return () => {
      history.scrollRestoration = restoration;
      window.removeEventListener("popstate", fromHistory);
      window.removeEventListener("portfolio:navigate", fromMenu);
      fade.current?.kill();
    };
  }, [navigate]);
  useLayoutEffect(() => {
    const page = main.current?.parentElement;
    if (!page) return undefined;
    const reveal = () => {
      scrollToSection(route.id, true);
      gsap.set(page, { clearProps: "clipPath,opacity" });
      if (!prefersReducedMotion()) {
        const mask = revealMask(route.effect, page);
        fade.current = gsap.fromTo(
          page,
          { opacity: 0, ...(mask.from ? { clipPath: mask.from } : {}) },
          {
            opacity: 1,
            ...(mask.to ? { clipPath: mask.to } : {}),
            duration: (route.seconds * 2) / 3,
            ease: "power2.out",
            clearProps: "opacity,clipPath",
          },
        );
      }
    };
    // Suspense can mount the requested section after the view has switched.
    if (document.getElementById(route.id)) {
      reveal();
      return undefined;
    } else {
      const observer = new MutationObserver(() => {
        if (document.getElementById(route.id)) {
          clearTimeout(timeout);
          observer.disconnect();
          reveal();
        }
      });
      observer.observe(page, { childList: true, subtree: true });
      const timeout = setTimeout(() => {
        observer.disconnect();
        reveal();
      }, 2500);
      return () => {
        observer.disconnect();
        clearTimeout(timeout);
      };
    }
  }, [route]);
  return { view: route.view, main, navigate };
}
