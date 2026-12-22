import { useEffect, useRef } from "react";
import { Mail, ArrowUp } from "lucide-react";

export function ContactArt({ kind }: { kind: "letter" | "rocket" }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const target = ref.current!.parentElement!;
    let disposed = false;
    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        void import("./contact-art")
          .then(({ createContactArt }) => {
            if (!disposed) stop = createContactArt(target, kind);
          })
          .catch(() => {
            /* The fallback icon stays visible. */
          });
      },
      { rootMargin: "350px" },
    );
    observer.observe(target);
    return () => {
      disposed = true;
      observer.disconnect();
      stop?.();
    };
  }, [kind]);
  const Icon = kind === "letter" ? Mail : ArrowUp;
  const resolution = kind === "letter" ? 512 : 120;
  return (
    <span ref={ref} aria-hidden className={"contact-art " + kind}>
      <canvas width={resolution} height={resolution} />
      <Icon size={kind === "letter" ? 64 : 22} />
    </span>
  );
}
