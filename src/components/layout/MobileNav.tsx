import { useEffect, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  House,
  PanelsTopLeft,
  FileText,
  Menu,
  MessageCircle,
  Search,
} from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { usePortfolio } from "@/data/content";
import { ThemeSwitch } from "./ThemeSwitch";

const tabs = [
  { id: "hero", label: "Home", Icon: House },
  { id: "projects", label: "Projects", Icon: PanelsTopLeft },
  { id: "cv", label: "Resume", Icon: FileText },
] as const;
const sections = [
  ["experience", "Experience"],
  ["skills", "Tech stack"],
  ["achievements", "Achievements"],
  ["about", "About"],
  ["contact", "Contact"],
] as const;

type MobileNavProps = {
  currentView: "home" | "cv";
  onNavigate: (id: string) => void;
  onOpenPalette: () => void;
  onChat: () => void;
};

export function MobileNav({ currentView, onNavigate, onOpenPalette, onChat }: MobileNavProps) {
  const { profile } = usePortfolio();
  const [active, setActive] = useState("hero");
  useEffect(() => {
    const phone = window.matchMedia("(width < 48rem)");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!phone.matches) return;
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
      if (!frame && phone.matches) frame = requestAnimationFrame(update);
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
  const secondary = sections.find(([id]) => id === active);
  const [open, setOpen] = useState(false);
  // Wait for the sheet to release the page scroll lock before measuring a destination.
  const afterClose = useRef<(() => void) | null>(null);
  const select = (action: () => void) => {
    afterClose.current = action;
    setOpen(false);
  };
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    const close = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  return (
    <>
      {" "}
      <header className="mobile-header md:hidden">
        <button
          className="mobile-identity"
          onClick={() => onNavigate("hero")}
          aria-label={profile.name + " — Home"}
        >
          <svg width="26" height="24" viewBox="0 0 26 24" fill="currentColor" aria-hidden>
            <path d="M0 21 10 3h5L5 21zm8 0L18 3h5L13 21zm9 0 4-7 4 7z" />
          </svg>
          <span>{profile.name}</span>
        </button>
        <div className="mobile-controls">
          <ThemeSwitch />
          <button aria-label="Open Aksh Chatbot" onClick={onChat}>
            <MessageCircle />
          </button>
        </div>
      </header>
      <nav className="phone-tabs md:hidden" aria-label="Primary navigation">
        {tabs.map(({ id, Icon, label }) => (
          <button
            key={id}
            aria-current={active === id ? "location" : undefined}
            onClick={() => onNavigate(id)}
          >
            <Icon aria-hidden />
            {label}
          </button>
        ))}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              aria-label={secondary ? "More, current section: " + secondary[1] : "More"}
              aria-current={secondary ? "location" : undefined}
            >
              <Menu aria-hidden />
              More
            </button>
          </SheetTrigger>
          <SheetContent
            side="bottom"
            className="mobile-menu"
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              const action = afterClose.current;
              afterClose.current = null;
              if (!action) return;
              event.preventDefault();
              requestAnimationFrame(action);
            }}
            data-lenis-prevent
          >
            <SheetTitle>Menu</SheetTitle>
            <nav aria-label="Portfolio sections">
              {sections.map(([id, label]) => (
                <button
                  key={id}
                  aria-current={active === id ? "location" : undefined}
                  onClick={() => select(() => onNavigate(id))}
                >
                  {label}
                  <ArrowDownRight />
                </button>
              ))}
            </nav>
            <button className="menu-search" onClick={() => select(onOpenPalette)}>
              <Search />
              Search portfolio
            </button>
            <div className="menu-social">
              {Object.entries(profile.socials).map(([key, url]) => (
                <a key={key} href={url} target="_blank" rel="noreferrer">
                  {key === "github" ? "GitHub" : key === "linkedin" ? "LinkedIn" : "LeetCode"}
                  <ArrowUpRight />
                </a>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </>
  );
}
