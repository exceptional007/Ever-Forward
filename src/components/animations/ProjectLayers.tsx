import { useEffect, useRef } from "react";

// Three layers fan apart with scroll. Project onto a small canvas to avoid a second WebGL renderer.
export function ProjectLayers({ selection }: { selection: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const turn = useRef<() => void>(() => {});
  useEffect(() => {
    const surface = canvas.current!;
    const ctx = surface.getContext("2d");
    if (!ctx) return;
    let disposed = false;
    let stop: (() => void) | undefined;
    void import("./project-layer-scene")
      .then(({ createLayers }) => {
        if (!disposed) stop = createLayers(surface, ctx, turn);
      })
      .catch(() => {
        /* The heading works independently of the decorative canvas. */
      });
    return () => {
      disposed = true;
      stop?.();
    };
  }, []);
  useEffect(() => {
    turn.current();
  }, [selection]);
  return (
    <canvas className="project-layers" width="160" height="160" ref={canvas} aria-hidden="true" />
  );
}
