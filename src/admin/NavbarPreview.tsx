import { useCallback, useEffect, useRef, useState } from "react";
import { FolderOpen, BriefcaseBusiness, Play, RotateCcw } from "lucide-react";
import { navEffects, type Content, type NavEffect } from "@/data/content";
import { fadeNavbarPage, revealNavbarPage } from "@/lib/navbar-motion";
import { prefersReducedMotion, type gsap } from "@/lib/gsap-motion";

export function NavbarPreview({
  settings: { effects, seconds },
  names,
}: {
  settings: Content["profile"]["navbar"];
  names: Record<string, string>;
}) {
  const page = useRef<HTMLDivElement>(null);
  const animation = useRef<gsap.core.Tween | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const previous = useRef({ effects, seconds });
  const [active, setActive] = useState<NavEffect>(effects[0]!);
  const play = useCallback(
    (effect: NavEffect) => {
      const frame = page.current;
      if (!frame) return;
      // Keep the sample above the controls visible below Studio's sticky navigation.
      const demo = frame.closest<HTMLElement>(".nav-demo");
      if (
        demo &&
        demo.getBoundingClientRect().top < parseFloat(getComputedStyle(demo).scrollMarginTop)
      ) {
        demo.scrollIntoView({ block: "start", behavior: "instant" });
      }
      window.clearTimeout(timer.current);
      animation.current?.kill();
      setActive(effect);
      animation.current = fadeNavbarPage(frame, seconds, () => {
        frame.toggleAttribute("data-experience");
        animation.current = revealNavbarPage(frame, effect, seconds, frame);
      });
    },
    [seconds],
  );
  useEffect(() => {
    const before = previous.current;
    previous.current = { effects, seconds };
    const added = effects.find((effect) => !before.effects.includes(effect));
    const changed =
      added ??
      (before.effects.includes(active) && !effects.includes(active) ? effects[0] : undefined);
    if (changed) setActive(changed);
    if (prefersReducedMotion() || (!changed && seconds === before.seconds)) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => play(changed ?? active), changed ? 0 : 160);
  }, [effects, seconds, active, play]);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      animation.current?.kill();
    },
    [],
  );
  return (
    <div className="nav-demo" role="group" aria-label="Live navbar preview">
      <div className="demo-title">
        <span className="studio-kicker">Live preview</span>
        <span>{names[active]}</span>
      </div>
      <div className="demo-window" aria-hidden="true">
        <div className="demo-page" ref={page}>
          <div>
            <span>01 / Work</span>
            <b>Projects</b>
            <FolderOpen />
          </div>
          <div>
            <span>02 / Career</span>
            <b>Experience</b>
            <BriefcaseBusiness />
          </div>
        </div>
      </div>
      <div className="demo-actions">
        {navEffects.map((effect) => (
          <button
            type="button"
            key={effect}
            aria-label={"Play " + names[effect]}
            onClick={() => play(effect)}
            data-active={active === effect}
          >
            {active === effect ? <RotateCcw /> : <Play />}
            {names[effect]}
          </button>
        ))}
      </div>
    </div>
  );
}
