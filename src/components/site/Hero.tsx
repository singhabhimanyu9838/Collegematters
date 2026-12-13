import heroAsset from "@/assets/hero-studio.jpg.asset.json";
import { splitParagraphs, type SiteSettings } from "@/lib/site-content";
import { CtaLink, container } from "./primitives";

export function Hero({ settings }: { settings: SiteSettings }) {
  const description = splitParagraphs(settings.hero_description);

  return (
    <section
      id="top"
      className="dark relative isolate overflow-hidden bg-background text-foreground"
    >
      <img
        src={heroAsset.url}
        alt="An empty podcast studio with two microphones facing each other across a table"
        fetchPriority="high"
        width={1792}
        height={1008}
        className="absolute inset-0 -z-20 size-full object-cover object-[70%_center]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/75 to-background/10 max-md:bg-background/70"
      />

      <div
        className={`${container} flex min-h-[calc(100svh-4rem)] flex-col justify-end pb-14 pt-24 md:pb-20`}
      >
        <p className="eyebrow text-muted-foreground">A podcast by College Fixers</p>
        <h1 className="headline mt-6 text-[clamp(3.75rem,12.5vw,11.5rem)] leading-[0.86]">
          {settings.hero_heading || settings.podcast_name}
        </h1>
        <p className="mt-8 max-w-2xl font-display text-[clamp(1.5rem,2.6vw,2.25rem)] italic leading-tight">
          {settings.tagline}
        </p>

        <div className="mt-8 max-w-xl space-y-4 text-base leading-relaxed text-muted-foreground md:text-lg">
          {description.map((lines) => (
            <p key={lines.join(" ")}>{lines.join(" ")}</p>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <CtaLink href="#apply">Be our next guest</CtaLink>
          <CtaLink href="#episodes" variant="outline">
            Explore our episodes
          </CtaLink>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          Guest participation is completely free.
        </p>
      </div>
    </section>
  );
}
