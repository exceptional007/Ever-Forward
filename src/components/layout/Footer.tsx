import { usePortfolio } from "@/data/content";
import { scrollToSection } from "@/lib/gsap-motion";
import { ArrowUp } from "lucide-react";
export function Footer() {
  const { profile } = usePortfolio();
  return (
    <footer className="minimal-footer">
      <span>
        © {new Date().getFullYear()} {profile.name}
      </span>
      <a href="/privacy/">Privacy policy</a>
      <a href="/admin">Admin</a>
      <button aria-label="Back to top" onClick={() => scrollToSection("hero")}>
        <ArrowUp size={16} />
      </button>
    </footer>
  );
}
