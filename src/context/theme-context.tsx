import { usePortfolio } from "@/data/content";
import { flushSync } from "react-dom";
import { revealTheme } from "@/lib/theme-reveal";
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";

type Theme = "dark" | "light";

type ThemeContextValue = {
  theme: Theme;
  toggle: (trigger?: HTMLElement) => void;
};

const ThemeContext = createContext<ThemeContextValue>({ theme: "dark", toggle: () => {} });

const STORAGE_KEY = "portfolio-theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const {
    profile: { transitions },
  } = usePortfolio();
  const [choice, setChoice] = useState<Theme | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === "light" || saved === "dark" ? saved : null;
    } catch {
      return null;
    }
  });

  const [system, setSystem] = useState<Theme>(() =>
    window.matchMedia("(prefers-color-scheme:light)").matches ? "light" : "dark",
  );
  const theme = choice ?? system;
  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme:light)");
    const sync = () => setSystem(media.matches ? "light" : "dark");
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", theme === "light");
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "light" ? "#fafcfb" : "#000000");
    if (!choice) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* Private browsing may block storage. */
    }
  }, [choice, theme]);

  const toggle = useCallback(
    (trigger?: HTMLElement) =>
      revealTheme(
        () => flushSync(() => setChoice(theme === "dark" ? "light" : "dark")),
        transitions,
        trigger,
      ),
    [theme, transitions],
  );
  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
