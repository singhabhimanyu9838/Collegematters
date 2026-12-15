import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

export const container = "mx-auto w-full max-w-[1160px] px-6";

/** One full-screen slide of the public page. */
export const slide =
  "relative isolate flex min-h-svh snap-start flex-col justify-center overflow-hidden pb-14 pt-28 md:pb-16";

/** Soft yellow light from the top of a slide. */
export function Glow({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("glow absolute inset-0 -z-10", className)} />;
}

export function SlideLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("eyebrow text-primary", className)}>{children}</p>;
}

export function Headline({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("headline text-[clamp(2rem,4.6vw,3.75rem)]", className)}>{children}</h2>;
}

/** Text with its last word in yellow. */
export function AccentLast({ text }: { text: string }) {
  const trimmed = text.trim();
  const cut = trimmed.lastIndexOf(" ");
  if (cut === -1) return <span className="text-primary">{trimmed}</span>;
  return (
    <>
      {trimmed.slice(0, cut)} <span className="text-primary">{trimmed.slice(cut + 1)}</span>
    </>
  );
}

const ctaBase =
  "group inline-flex items-center justify-center gap-2.5 rounded-sm px-7 py-4 text-sm font-extrabold uppercase tracking-wide transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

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
          ? "bg-primary text-primary-foreground hover:-translate-y-0.5 hover:shadow-glow"
          : "border border-border text-foreground hover:border-primary hover:text-primary",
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
