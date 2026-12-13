import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Fades its content in when it scrolls into view. Content stays visible without JavaScript. */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return undefined;
    if (node.getBoundingClientRect().top < window.innerHeight) return undefined;
    node.dataset["reveal"] = "pending";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          node.dataset["reveal"] = "in";
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-reveal="in" className={cn(className)}>
      {children}
    </div>
  );
}
