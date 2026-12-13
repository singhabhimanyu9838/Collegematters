import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

export const container = "mx-auto w-full max-w-[1320px] px-6 md:px-10";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("eyebrow text-muted-foreground", className)}>{children}</p>;
}

export function Headline({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={cn("headline text-[clamp(2.5rem,6.2vw,5.75rem)]", className)}>{children}</h2>
  );
}

const ctaBase =
  "group inline-flex items-center justify-center gap-3 px-7 py-4 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

/** Solid call-to-action that scrolls to a section of the page. */
export function CtaLink({
  href,
  children,
  variant = "solid",
  external = false,
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline";
  external?: boolean;
  className?: string;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        ctaBase,
        variant === "solid"
          ? "bg-foreground text-background hover:bg-foreground/85"
          : "border border-foreground/40 text-foreground hover:border-foreground hover:bg-foreground hover:text-background",
        className,
      )}
    >
      {children}
      <ArrowRight
        aria-hidden="true"
        className="size-4 transition-transform group-hover:translate-x-1"
      />
    </a>
  );
}
