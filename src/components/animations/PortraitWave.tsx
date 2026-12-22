import type { WaveSettings } from "@/data/content";
import { useEffect, useRef, useLayoutEffect } from "react";
import { useTheme } from "@/context/theme-context";

export function PortraitWave({ settings }: { settings: WaveSettings }) {
  const current = useRef(settings);
  useLayoutEffect(() => {
    current.current = settings;
  }, [settings]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const surface = canvas.current!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let dispose: (() => void) | undefined;
    let cancelled = false;
    const start = async () => {
      if (!motion.matches) return;
      const { createWave } = await import("./portrait-scene");
      if (cancelled || !motion.matches || dispose) return;
      dispose = createWave(surface, () => current.current);
    };
    const sync = () => {
      dispose?.();
      dispose = undefined;
      if (motion.matches) void start().catch(() => surface.removeAttribute("data-ready"));
    };
    sync();
    motion.addEventListener("change", sync);
    return () => {
      cancelled = true;
      motion.removeEventListener("change", sync);
      dispose?.();
    };
  }, []);

  return (
    <div
      className="portrait-wave"
      aria-hidden
      style={{ opacity: Math.min(1, settings.intensity * 0.55) }}
    >
      <canvas ref={canvas} data-theme={theme} />
      <svg viewBox="0 0 420 180" preserveAspectRatio="none" fill="none">
        {Array.from({ length: 24 }, (_, i) => {
          const amplitude = (60 - i * 5.2) * Math.min(1.2, settings.intensity);
          return (
            <path
              key={i}
              d={`M 0 ${58 + i * 2.8} c 70 ${-amplitude}, 140 ${-amplitude}, 210 0 s 140 ${amplitude}, 210 0`}
              stroke="currentColor"
              strokeDasharray="0.4 4"
              strokeLinecap="round"
              strokeWidth="1.35"
            />
          );
        })}
      </svg>
    </div>
  );
}
