import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { gsap } from "@/lib/gsap-motion";
import "./cursor.css";

export function CustomCursor() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const media = gsap.matchMedia();
    media.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)",
      () => {
        let active = true;
        let stop: (() => void) | undefined;
        import("./cursor-orbit")
          .then(({ mountOrbit }) => {
            if (active) stop = mountOrbit(canvas);
          })
          .catch(() => {
            /* Leave the native cursor in place if the module is unavailable. */
          });
        return () => {
          active = false;
          stop?.();
        };
      },
    );
    return () => media.revert();
  }, []);
  return createPortal(
    <canvas
      ref={ref}
      width={160}
      height={160}
      className="cursor-orbit"
      aria-hidden="true"
      hidden
    />,
    document.body,
  );
}
