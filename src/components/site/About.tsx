import { splitParagraphs, type SiteSettings } from "@/lib/site-content";
import { Eyebrow, Headline, container } from "./primitives";
import { Reveal } from "./Reveal";

const PHILOSOPHY = [
  {
    title: "The right college matters.",
    body: "Your college environment can influence your learning, exposure and opportunities.",
  },
  {
    title: "The right branch matters.",
    body: "Understanding your interests and career possibilities can help you make better academic decisions.",
  },
  {
    title: "The right guidance matters.",
    body: "Learning from people who have already experienced the journey can help you see possibilities you might otherwise miss.",
  },
];

/** Paragraphs of prose; a block of several lines (the students' questions) is set apart. */
export function Prose({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className}>
      {splitParagraphs(text).map((lines) =>
        lines.length > 1 ? (
          <ul key={lines.join("|")} className="my-8 space-y-2 border-l border-foreground pl-6">
            {lines.map((line) => (
              <li key={line} className="font-display text-2xl italic leading-snug md:text-3xl">
                {line}
              </li>
            ))}
          </ul>
        ) : (
          <p key={lines.join("|")} className="mb-5 last:mb-0">
            {lines[0]}
          </p>
        ),
      )}
    </div>
  );
}

export function About({ settings }: { settings: SiteSettings }) {
  return (
    <>
      <section id="about" className="bg-background py-24 md:py-36">
        <div className={container}>
          <Reveal>
            <Eyebrow>What is College Matters?</Eyebrow>
            <Headline className="mt-6 max-w-5xl">
              Because the right guidance can change a student&rsquo;s entire journey.
            </Headline>
          </Reveal>

          <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-7">
              <Prose
                text={settings.podcast_about}
                className="max-w-2xl text-lg leading-relaxed text-foreground/85"
              />
            </Reveal>

            <Reveal className="lg:col-span-4 lg:col-start-9">
              <dl className="space-y-10 border-t border-foreground pt-8">
                {settings.mission.trim() && (
                  <div>
                    <dt className="eyebrow text-muted-foreground">Our mission</dt>
                    <dd className="mt-4 font-display text-2xl leading-snug">{settings.mission}</dd>
                  </div>
                )}
                {settings.vision.trim() && (
                  <div>
                    <dt className="eyebrow text-muted-foreground">Our vision</dt>
                    <dd className="mt-4">
                      <Prose
                        text={settings.vision}
                        className="leading-relaxed text-foreground/80"
                      />
                    </dd>
                  </div>
                )}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="philosophy-heading"
        className="dark bg-background py-24 text-foreground md:py-32"
      >
        <div className={container}>
          <Eyebrow>
            <span id="philosophy-heading">Our philosophy</span>
          </Eyebrow>
          <ol className="mt-12 grid gap-px bg-border md:grid-cols-3">
            {PHILOSOPHY.map((item, index) => (
              <li
                key={item.title}
                className="bg-background py-10 md:px-10 md:first:pl-0 md:last:pr-0"
              >
                <Reveal>
                  <span className="eyebrow text-muted-foreground">0{index + 1}</span>
                  <h3 className="headline mt-6 text-4xl md:text-5xl">{item.title}</h3>
                  <p className="mt-6 max-w-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <Reveal>
            <p className="mt-16 max-w-3xl font-display text-3xl italic leading-tight md:text-5xl">
              Because a better-informed student can make a better decision.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
