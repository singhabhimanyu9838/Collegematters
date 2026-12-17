import heroAsset from "@/assets/hero-mic.jpg.asset.json";
import { splitParagraphs, type SiteSettings } from "@/lib/site-content";
import { AccentLast, CtaLink, Glow, container, slide } from "./primitives";

export function Hero({ settings }: { settings: SiteSettings }) {
  const heading =
    settings.hero_heading.trim() || settings.podcast_name.trim() || "College Matters.";
  const tagline = settings.tagline.trim();
  const description = splitParagraphs(settings.hero_description).map((lines) => lines.join(" "));

  return (
    <section id="top" data-slide="1" className={`${slide} bg-background`}>
      <img
        src={heroAsset.url}
        alt="A studio podcast microphone lit in yellow against a black background"
        fetchPriority="high"
        width={1792}
        height={1008}
        className="absolute inset-0 -z-20 size-full object-cover object-[78%_center]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/85 to-transparent max-lg:bg-background/75"
      />
      <Glow />

      <div className={container}>
        <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-muted-foreground">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />A podcast by
          College Fixers
        </p>
        <h1 className="headline mt-7 text-[clamp(2.75rem,9vw,7rem)]">
          <AccentLast text={heading} />
        </h1>
        {tagline.length > 0 && (
          <p className="mt-7 max-w-2xl font-display text-[clamp(1.25rem,2.4vw,1.875rem)] font-semibold leading-snug">
            &ldquo;{tagline}&rdquo;
          </p>
        )}
        {description.length > 0 && (
          <div className="mt-5 max-w-xl space-y-3 text-base leading-relaxed text-muted-foreground md:text-[1.0625rem]">
            {description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        )}

        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <CtaLink href="#episodes" variant="outline">
            Explore episodes
          </CtaLink>
          <CtaLink href="#guest">Become a guest</CtaLink>
        </div>
      </div>
    </section>
  );
}
