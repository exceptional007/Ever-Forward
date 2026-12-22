import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap, prefersReducedMotion, scrollToSection } from "@/lib/gsap-motion";

import { usePortfolio, type NavEffect } from "@/data/content";
import { createEffectCycle } from "@/lib/effect-cycle";

import { fadeNavbarPage, revealNavbarPage } from "@/lib/navbar-motion";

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
      else fade.current = fadeNavbarPage(page, navbar.seconds, commit);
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
        fade.current = revealNavbarPage(page, route.effect, route.seconds);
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
