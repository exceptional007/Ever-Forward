import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, scrollToSection } from "@/lib/gsap-motion";

type View = "home" | "cv";
const destination = (id: string) => ({ id, view: (id === "cv" ? "cv" : "home") as View });
export function usePortfolioNavigation() {
  const [route, setRoute] = useState(() => destination(location.hash.slice(1) || "hero"));
  const main = useRef<HTMLElement>(null);
  const fade = useRef<gsap.core.Tween | null>(null);
  const navigate = useCallback((id: string, updateHistory = true) => {
    const page = main.current?.parentElement;
    const hash = id === "hero" ? "" : "#" + id;
    if (updateHistory && location.hash !== hash)
      history.pushState(null, "", location.pathname + location.search + hash);
    fade.current?.kill();
    const commit = () => setRoute(destination(id));
    if (!page || prefersReducedMotion()) commit();
    else
      fade.current = gsap.to(page, {
        opacity: 0,
        duration: 0.18,
        ease: "power1.inOut",
        onComplete: commit,
      });
  }, []);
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
      if (prefersReducedMotion()) gsap.set(page, { clearProps: "opacity" });
      else
        fade.current = gsap.fromTo(
          page,
          { opacity: 0 },
          { opacity: 1, duration: 0.36, ease: "power2.out", clearProps: "opacity" },
        );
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
