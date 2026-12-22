import { ThemeSwitch } from "./ThemeSwitch";
import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap-motion";
import { ArrowUpRight, Menu } from "lucide-react";
import { usePortfolio } from "@/data/content";
import "./navbar.css";

const links = [
  ["hero", "Home"],
  ["projects", "Work"],
  ["experience", "Experience"],
  ["skills", "Stack"],
  ["about", "About"],
  ["contact", "Contact"],
  ["cv", "CV"],
] as const;

type NavbarProps = {
  active: string;
  onOpenPalette: () => void;
  onNavigate: (id: string) => void;
};

export function Navbar({ active, onOpenPalette, onNavigate }: NavbarProps) {
  const { profile } = usePortfolio();
  const bar = useRef<HTMLElement>(null);
  const rail = useRef<HTMLElement>(null);
  const marker = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(min-width: 48rem) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from(bar.current, {
        y: -12,
        opacity: 0,
        duration: 0.48,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    });
    return () => media.revert();
  }, []);

  useLayoutEffect(() => {
    const nav = rail.current!;
    const line = marker.current!;
    const place = (animate: boolean) => {
      const button = nav.querySelector<HTMLElement>("[aria-current]");
      const target = button
        ? { x: button.offsetLeft + (button.offsetWidth - line.offsetWidth) / 2, opacity: 1 }
        : { opacity: 0 };
      gsap.killTweensOf(line);
      if (animate && !prefersReducedMotion() && line.style.transform) {
        gsap.to(line, { ...target, duration: 0.36, ease: "power3.out" });
      } else gsap.set(line, target);
    };
    place(true);
    let width = nav.offsetWidth;
    const resize = new ResizeObserver(() => {
      if (width !== nav.offsetWidth) {
        width = nav.offsetWidth;
        place(false);
      }
    });
    resize.observe(nav);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => place(false);
    media.addEventListener("change", sync);
    return () => {
      resize.disconnect();
      media.removeEventListener("change", sync);
      gsap.killTweensOf(line);
    };
  }, [active]);

  return (
    <header ref={bar} className="site-bar">
      <button
        className="site-brand"
        onClick={() => onNavigate("hero")}
        aria-label={profile.name + " — Home"}
      >
        <svg width="36" height="36" viewBox="0 0 26 24" fill="currentColor" aria-hidden>
          <path d="M0 21 10 3h5L5 21zm8 0L18 3h5L13 21zm9 0 4-7 4 7z" />
        </svg>
        <span>
          {profile.name}
          <small>{profile.role}</small>
        </span>
      </button>
      <nav ref={rail} aria-label="Main navigation">
        <span ref={marker} className="bar-marker" aria-hidden />
        {links.map(([id, label]) => (
          <button
            key={id}
            aria-current={active === id ? "location" : undefined}
            onClick={() => onNavigate(id)}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="bar-actions">
        <a href={"mailto:" + profile.email}>
          Let’s talk <ArrowUpRight size={18} aria-hidden />
        </a>
        <ThemeSwitch />
        <button
          onClick={onOpenPalette}
          aria-label="Open navigation and actions"
          aria-haspopup="dialog"
          aria-keyshortcuts="Control+k Meta+k"
        >
          <Menu size={22} strokeWidth={1.65} aria-hidden />
        </button>
      </div>
    </header>
  );
}
