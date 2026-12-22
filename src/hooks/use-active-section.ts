import { useEffect, useState } from "react";

export function useActiveSection(currentView: "home" | "cv") {
  const [active, setActive] = useState("hero");
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (currentView === "cv") {
        setActive("cv");
        return;
      }
      const line = Math.min(window.innerHeight * 0.35, 210);
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const current = Array.from(document.querySelectorAll("main section[id]"))
        .reverse()
        .find((section) => atBottom || section.getBoundingClientRect().top <= line);
      setActive(current?.id ?? "hero");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [currentView]);
  return active;
}
