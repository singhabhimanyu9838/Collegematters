import { AccentLast, CtaLink, Glow, Headline, SlideLabel, container, slide } from "./primitives";
import { Reveal } from "./Reveal";

const GUESTS = [
  "Entrepreneurs and Founders",
  "IITians and College Alumni",
  "Industry Professionals",
  "Educators and Mentors",
  "Creators and Experts",
  "People with Unique Journeys",
];

const FACTS = [
  "Guest participation is completely free.",
  "All recordings are conducted online.",
  "Recording schedules are coordinated mutually.",
  "You don’t need to be famous to become a guest.",
];

export function BecomeGuest() {
  return (
    <section id="guest" data-slide="4" className={`${slide} border-t border-border bg-surface`}>
      <Glow />
      <div className={`${container} grid items-center gap-12 lg:grid-cols-2 lg:gap-20`}>
        <div>
          <SlideLabel>04 / Become a guest</SlideLabel>
          <Headline className="mt-5">
            <AccentLast text="Your experience could be someone else’s guidance." />
          </Headline>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
            We&rsquo;re looking for people with experiences, knowledge and stories that can help
            students understand colleges, careers, opportunities and life beyond classrooms.
          </p>
          <CtaLink href="#apply" className="mt-9 w-full sm:w-auto">
            Apply to be a guest
          </CtaLink>
        </div>

        <Reveal>
          <ul aria-label="Who we are looking for" className="border-t border-border">
            {GUESTS.map((guest, index) => (
              <li
                key={guest}
                className="flex items-baseline gap-4 border-b border-border py-3.5 font-display text-lg font-semibold md:text-xl"
              >
                <span className="eyebrow text-primary">{String(index + 1).padStart(2, "0")}</span>
                {guest}
              </li>
            ))}
          </ul>

          <h3 className="eyebrow mt-9 text-primary">Why join us?</h3>
          <p className="mt-3 text-lg leading-relaxed">
            Share your journey, help students and become part of meaningful conversations.
          </p>
          <ul className="mt-5 space-y-2 text-[0.9375rem] text-muted-foreground">
            {FACTS.map((fact) => (
              <li key={fact} className="flex items-start gap-3">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                {fact}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
