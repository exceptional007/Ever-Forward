import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/theme-context";

export function ThemeSwitch() {
  const { theme, toggle } = useTheme();
  const Icon = theme === "dark" ? Sun : Moon;
  return (
    <button
      type="button"
      className="theme-switch"
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      onClick={(event) => toggle(event.currentTarget)}
    >
      <Icon aria-hidden size={17} strokeWidth={1.7} />
    </button>
  );
}
