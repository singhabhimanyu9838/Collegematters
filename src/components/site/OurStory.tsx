import { splitParagraphs, type SiteSettings } from "@/lib/site-content";
import { cn } from "@/lib/utils";
import { AccentLast, Glow, Headline, SlideLabel, container, slide } from "./primitives";
import { Reveal } from "./Reveal";

interface Stage {
  title: string;
  text: string;
}

/** Each block of the story text is one stage: its first line is the title, the rest the text. */
function toStages(story: string): Stage[] {
  return splitParagraphs(story).map((lines) => ({
    title: lines[0] ?? "",
    text: lines.slice(1).join(" "),
  }));
}

/** The founder story as a connected timeline: across on desktop, downwards on phones. */
export function OurStory({ settings }: { settings: SiteSettings }) {
  const stages = toStages(settings.founder_story);

  return (
    <section id="story" data-slide="2" className={`${slide} border-t border-border bg-surface`}>
      <Glow />
      <div className={container}>
        <SlideLabel>02 / Our story</SlideLabel>
        <Headline className="mt-5">
          <AccentLast text="Why we started." />
        </Headline>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
          One personal experience became a purpose bigger than myself.
        </p>

        <Reveal className="mt-12 lg:mt-16">
          <ol className="grid gap-8 lg:grid-flow-col lg:auto-cols-fr lg:gap-6">
            {stages.map((stage, index) => {
              const last = index === stages.length - 1;
              return (
                <li
                  key={stage.title}
                  style={{ transitionDelay: `${index * 110}ms` }}
                  className="reveal-item relative grid grid-cols-[3rem_minmax(0,1fr)] gap-x-5 lg:block"
                >
                  {!last && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-8 left-6 top-12 w-px bg-primary/50 lg:-right-6 lg:bottom-auto lg:left-12 lg:top-6 lg:h-px lg:w-auto"
                    />
                  )}
                  <span
                    className={cn(
                      "relative flex size-12 items-center justify-center rounded-full border font-mono text-sm font-medium",
                      last
                        ? "border-primary bg-primary text-primary-foreground shadow-glow"
                        : "border-primary/60 bg-surface text-primary",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="pt-2.5 lg:pr-2 lg:pt-6">
                    <h3
                      className={cn(
                        "font-display text-lg font-bold uppercase leading-tight tracking-tight",
                        last && "text-primary",
                      )}
                    >
                      {stage.title}
                    </h3>
                    {stage.text.length > 0 && (
                      <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                        {stage.text}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </Reveal>

        <p className="headline mt-12 max-w-3xl border-l-2 border-primary pl-5 text-xl text-primary md:text-2xl lg:mt-16">
          No student should have to figure it all out alone.
        </p>
      </div>
    </section>
  );
}
