import journeyAsset from "@/assets/student-journey.jpg.asset.json";
import { splitParagraphs, type SiteSettings } from "@/lib/site-content";
import { AccentLast, Glow, Headline, SlideLabel, container, slide } from "./primitives";
import { Reveal } from "./Reveal";

/** Short paragraphs carry the turns of the story, so they are set brighter. */
const PULL_LINE_MAX = 64;

export function Story({ settings }: { settings: SiteSettings }) {
  const paragraphs = splitParagraphs(settings.founder_story).map((lines) => lines.join(" "));

  return (
    <section id="story" data-slide="2" className={`${slide} border-t border-border bg-surface`}>
      <Glow />
      <div
        className={`${container} grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-20`}
      >
        <Reveal>
          <SlideLabel>02 / Our story</SlideLabel>
          <Headline className="mt-5">
            <AccentLast text="Why we started." />
          </Headline>

          <div className="mt-8 max-w-xl space-y-4 text-base leading-relaxed md:text-[1.0625rem]">
            {paragraphs.map((paragraph) => (
              <p
                key={paragraph}
                className={
                  paragraph.length <= PULL_LINE_MAX
                    ? "font-medium text-foreground"
                    : "text-muted-foreground"
                }
              >
                {paragraph}
              </p>
            ))}
          </div>

          <p className="mt-9 max-w-xl border-l-2 border-primary pl-5 font-display text-xl font-bold uppercase leading-snug text-primary md:text-2xl">
            One conversation can change a student&rsquo;s journey.
          </p>
        </Reveal>

        <img
          src={journeyAsset.url}
          alt="A student with a backpack walking alone at night towards a college building, lit by one yellow street lamp"
          loading="lazy"
          width={1152}
          height={1440}
          className="hidden aspect-[4/5] w-full rounded-2xl border border-border object-cover md:block"
        />
      </div>
    </section>
  );
}
