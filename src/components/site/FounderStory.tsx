import campusAsset from "@/assets/campus-journey.jpg.asset.json";
import { splitParagraphs, type SiteSettings } from "@/lib/site-content";
import { Eyebrow, Headline, container } from "./primitives";
import { Reveal } from "./Reveal";

/** Short single-line paragraphs carry the turns of the story, so they are set large. */
const PULL_LINE_MAX = 64;

export function FounderStory({ settings }: { settings: SiteSettings }) {
  const paragraphs = splitParagraphs(settings.founder_story);

  return (
    <section id="story" className="bg-card py-24 md:py-36">
      <div className={container}>
        <Reveal>
          <Eyebrow>Our story</Eyebrow>
          <Headline className="mt-6 max-w-5xl">
            We started this for the student we once were.
          </Headline>
        </Reveal>

        <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-10">
          <figure className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <img
              src={campusAsset.url}
              alt="A student with a backpack walking alone down a tree-lined path towards a college building"
              loading="lazy"
              width={1152}
              height={1440}
              className="aspect-[4/5] w-full object-cover"
            />
            <figcaption className="eyebrow mt-4 text-muted-foreground">
              The journey every student takes
            </figcaption>
          </figure>

          <div className="lg:col-span-6 lg:col-start-7">
            {paragraphs.map((lines) => {
              const key = lines.join("|");
              if (lines.length > 1) {
                return (
                  <Reveal key={key}>
                    <ul className="my-10 space-y-2 border-l border-foreground pl-6">
                      {lines.map((line) => (
                        <li
                          key={line}
                          className="font-display text-2xl italic leading-snug md:text-3xl"
                        >
                          {line}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                );
              }
              const line = lines[0] ?? "";
              return line.length <= PULL_LINE_MAX ? (
                <Reveal key={key}>
                  <p className="my-10 font-display text-3xl leading-tight md:text-[2.75rem]">
                    {line}
                  </p>
                </Reveal>
              ) : (
                <Reveal key={key}>
                  <p className="mb-6 text-lg leading-relaxed text-foreground/85">{line}</p>
                </Reveal>
              );
            })}
          </div>
        </div>

        <Reveal>
          <p className="headline mt-24 border-t border-foreground pt-12 text-[clamp(2.25rem,5.4vw,5rem)]">
            Now, we want to make sure the next student doesn&rsquo;t have to figure everything out
            alone.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
