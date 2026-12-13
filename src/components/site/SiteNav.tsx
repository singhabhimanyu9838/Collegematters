import { useState } from "react";
import { Menu } from "lucide-react";

import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { SiteSettings } from "@/lib/site-content";
import { container } from "./primitives";

const LINKS = [
  { href: "#about", label: "About" },
  { href: "#story", label: "Our Story" },
  { href: "#episodes", label: "Episodes" },
  { href: "#topics", label: "Topics" },
  { href: "#guests", label: "Become a Guest" },
];

export function Wordmark({ settings }: { settings: SiteSettings }) {
  const name = settings.podcast_name.trim() || "College Matters";
  if (settings.logo_url.trim()) {
    return (
      <img src={settings.logo_url} alt={name} className="h-8 w-auto max-w-[180px] object-contain" />
    );
  }
  return <span className="font-display text-2xl uppercase leading-none tracking-wide">{name}</span>;
}

export function SiteNav({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="dark sticky top-0 z-40 border-b border-border bg-background/90 text-foreground backdrop-blur-md">
      <div className={`${container} flex h-16 items-center justify-between gap-6`}>
        <a href="#top" aria-label="College Matters, back to top" className="shrink-0">
          <Wordmark settings={settings} />
        </a>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#apply"
            className="bg-foreground px-5 py-2.5 text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-background transition-colors hover:bg-foreground/85"
          >
            Be our next guest
          </a>
        </nav>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            aria-label="Open menu"
            className="-mr-2 inline-flex size-10 items-center justify-center lg:hidden"
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent
            side="right"
            className="dark w-full border-border bg-background text-foreground sm:max-w-sm"
          >
            <SheetTitle className="eyebrow text-muted-foreground">Menu</SheetTitle>
            <nav aria-label="Mobile" className="mt-10 flex flex-col px-4">
              {LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="border-b border-border py-5 font-display text-3xl uppercase"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#apply"
                onClick={() => setOpen(false)}
                className="mt-10 bg-foreground px-6 py-4 text-center text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-background"
              >
                Be our next guest
              </a>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
