import type { ContentItem } from "@/lib/site-content";
import { Eyebrow, Headline, container } from "./primitives";
import { Reveal } from "./Reveal";

export function WhoCanBeGuest({ categories }: { categories: ContentItem[] }) {
  return (
    <section id="guests" className="bg-card py-24 md:py-36">
      <div className={`${container} grid gap-14 lg:grid-cols-12 lg:gap-10`}>
        <Reveal className="lg:col-span-6">
          <Eyebrow>Who can become a guest?</Eyebrow>
          <Headline className="mt-6">
            Your experience could be someone else&rsquo;s guidance.
          </Headline>
          <div className="mt-8 max-w-lg space-y-4 text-lg leading-relaxed text-foreground/80">
            <p>
              We don&rsquo;t believe meaningful conversations are limited to celebrities or famous
              personalities.
            </p>
            <p>We want to hear from people who have something valuable to share.</p>
          </div>
          <blockquote className="mt-12 max-w-lg border-l border-foreground pl-6 font-display text-2xl italic leading-snug md:text-3xl">
            You don&rsquo;t need to be famous to become a guest. We value meaningful experiences,
            useful knowledge and honest conversations over popularity.
          </blockquote>
        </Reveal>

        <Reveal className="lg:col-span-5 lg:col-start-8">
          <p className="eyebrow text-muted-foreground">For example</p>
          <ul className="mt-6 border-t border-foreground">
            {categories.map((category) => (
              <li
                key={category.id}
                className="border-b border-border py-4 font-display text-2xl md:text-[1.75rem]"
              >
                {category.title}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
            These are examples, not a checklist. If your journey could help a student, we&rsquo;d
            like to hear from you.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function WhyBeGuest({ benefits }: { benefits: ContentItem[] }) {
  return (
    <section id="why" className="bg-background py-24 md:py-36">
      <div className={container}>
        <Reveal>
          <Eyebrow>Why become a guest?</Eyebrow>
          <Headline className="mt-6 max-w-4xl">Your story can make a difference.</Headline>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-foreground/80">
            Your experiences might be exactly what another student needs to hear.
          </p>
        </Reveal>

        <ol className="mt-16 grid gap-x-10 gap-y-12 border-t border-foreground pt-12 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, index) => (
            <li key={benefit.id}>
              <Reveal>
                <span className="eyebrow text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="headline mt-5 text-3xl">{benefit.title}</h3>
                <p className="mt-4 leading-relaxed text-foreground/75">{benefit.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>

        <p className="mt-16 inline-block bg-foreground px-6 py-4 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-background">
          Guest participation is completely free.
        </p>
      </div>
    </section>
  );
}

const STEPS = [
  {
    title: "Express your interest",
    body: "Fill in a short application form with your name and WhatsApp number.",
  },
  {
    title: "We connect",
    body: "Our team will contact you on WhatsApp to understand your background and discuss the conversation.",
  },
  {
    title: "Let's record",
    body: "We coordinate an online recording and have a meaningful conversation.",
  },
];

const NOTES = [
  "All recordings are conducted online.",
  "Guest participation is free.",
  "Recording schedules are mutually coordinated.",
  "Participation is subject to confirmation.",
];

export function HowItWorks() {
  return (
    <section id="how" className="dark bg-background py-24 text-foreground md:py-36">
      <div className={container}>
        <Reveal>
          <Eyebrow>How does it work?</Eyebrow>
          <Headline className="mt-6 max-w-4xl">
            It&rsquo;s simple. Let&rsquo;s have a conversation.
          </Headline>
        </Reveal>

        <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
          {STEPS.map((step, index) => (
            <li key={step.title} className="border-t border-foreground pt-8">
              <Reveal>
                <span className="eyebrow text-muted-foreground">Step 0{index + 1}</span>
                <h3 className="headline mt-6 text-4xl">{step.title}</h3>
                <p className="mt-5 max-w-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>

        <ul className="mt-16 grid gap-x-10 gap-y-3 border-t border-border pt-8 text-sm text-muted-foreground sm:grid-cols-2 lg:grid-cols-4">
          {NOTES.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
