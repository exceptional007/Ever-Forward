import { usePortfolio } from "@/data/content";
import { scrollToSection } from "@/lib/gsap-motion";
import { ContactArt } from "@/components/animations/ContactArt";
import "./contact.css";

export function Footer() {
  const { profile } = usePortfolio();
  return (
    <footer className="site-footer minimal-footer">
      <span>
        © {new Date().getFullYear()} {profile.name}
      </span>
      <nav aria-label="Footer">
        <a href="/privacy/">Privacy policy</a>
        <a href="/admin">Admin</a>
      </nav>
      <button
        onClick={() => {
          document.querySelector<HTMLElement>("#main")?.focus({ preventScroll: true });
          scrollToSection("hero");
        }}
      >
        Back to top <ContactArt kind="rocket" />
      </button>
    </footer>
  );
}
