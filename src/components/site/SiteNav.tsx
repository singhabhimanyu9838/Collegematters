import { useEffect, useState } from "react";
import { Menu } from "lucide-react";

import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { SiteSettings } from "@/lib/site-content";
import { AccentLast } from "./primitives";

const SLIDES = [
  { href: "#top", label: "About" },
  { href: "#story", label: "Our Story" },
  { href: "#episodes", label: "Episodes" },
  { href: "#guest", label: "Become a Guest" },
  { href: "#apply", label: "Apply" },
];
const LINKS = SLIDES.slice(0, 3);

export function Wordmark({ settings }: { settings: SiteSettings }) {
  const name = settings.podcast_name.trim() || "College Matters";
  if (settings.logo_url.trim()) {
    return (
      <img src={settings.logo_url} alt={name} className="h-7 w-auto max-w-[160px] object-contain" />
    );
  }
  return (
    <span className="font-display text-[1.0625rem] font-bold leading-none">
      <AccentLast text={name} />
    </span>
  );
}

/** The number of the slide that currently crosses the middle of the screen. */
function useActiveSlide(): number {
  const [active, setActive] = useState(1);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const number = Number(entry.target.getAttribute("data-slide"));
          if (Number.isInteger(number) && number > 0) setActive(number);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const node of document.querySelectorAll("[data-slide]")) observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return active;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

const guestButton =
  "rounded-full bg-primary-soft font-extrabold text-primary-foreground transition hover:bg-primary";

export function SiteNav({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const active = useActiveSlide();
  const counter = `${pad(active)} / ${pad(SLIDES.length)}`;

  return (
    <>
      <header className="sticky top-4 z-40 -mb-[4.25rem] px-4">
        <div className="relative mx-auto flex h-[3.25rem] max-w-[1160px] items-center justify-between gap-4 overflow-hidden rounded-full border border-border bg-nav pl-5 pr-2 shadow-nav">
          <div aria-hidden="true" className="nav-glow" />
          <a
            href="#top"
            aria-label="College Matters, back to the start"
            className="relative shrink-0"
          >
            <Wordmark settings={settings} />
          </a>

          <nav aria-label="Main" className="relative hidden items-center gap-7 md:flex">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[0.84375rem] font-semibold text-foreground/60 transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="relative flex items-center gap-2">
            <span
              aria-label={`Slide ${active} of ${SLIDES.length}`}
              className="eyebrow hidden px-2 text-primary sm:inline lg:hidden"
            >
              {counter}
            </span>
            <a
              href="#guest"
              className={`${guestButton} whitespace-nowrap px-4 py-2.5 text-[0.78125rem] sm:px-5 sm:text-[0.84375rem]`}
            >
              Become a Guest
            </a>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                aria-label="Open menu"
                className="inline-flex size-9 items-center justify-center rounded-full md:hidden"
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-full border-border bg-background text-foreground sm:max-w-sm"
              >
                <SheetTitle className="eyebrow text-primary">Menu</SheetTitle>
                <nav aria-label="Mobile" className="mt-8 flex flex-col px-4">
                  {LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="border-b border-border py-5 font-display text-2xl font-bold"
                    >
                      {link.label}
                    </a>
                  ))}
                  <a
                    href="#guest"
                    onClick={() => setOpen(false)}
                    className={`${guestButton} mt-10 px-6 py-4 text-center`}
                  >
                    Become a Guest
                  </a>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <nav
        aria-label="Slides"
        className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex"
      >
        <span
          aria-label={`Slide ${active} of ${SLIDES.length}`}
          className="eyebrow mb-1 text-primary [writing-mode:vertical-rl]"
        >
          {counter}
        </span>
        {SLIDES.map((item, index) => (
          <a
            key={item.href}
            href={item.href}
            aria-label={item.label}
            aria-current={active === index + 1 ? "true" : undefined}
            className="h-6 w-0.5 rounded-full bg-border transition-colors hover:bg-foreground aria-[current=true]:bg-primary"
          />
        ))}
      </nav>
    </>
  );
}
