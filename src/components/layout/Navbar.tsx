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
] as const;

type NavbarProps = {
  active: string;
  onOpenPalette: () => void;
  onNavigate: (id: string) => void;
};

export function Navbar({ active, onOpenPalette, onNavigate }: NavbarProps) {
  const { profile } = usePortfolio();
  return (
    <header className="site-bar">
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
      <nav aria-label="Main navigation">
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
