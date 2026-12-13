import { Eyebrow, Headline, container } from "./primitives";
import { Reveal } from "./Reveal";

const GAINS = [
  "Better understanding of colleges.",
  "Clarity about different engineering branches.",
  "Insights into different career paths.",
  "Knowledge of industry expectations.",
  "Exposure to entrepreneurship.",
  "Lessons from failures and achievements.",
  "Practical advice from experienced people.",
  "Awareness of opportunities beyond traditional career paths.",
];

export function Purpose() {
  return (
    <section id="purpose" className="bg-background py-24 md:py-36">
      <div className={`${container} grid gap-14 lg:grid-cols-12 lg:gap-10`}>
        <Reveal className="lg:col-span-6">
          <Eyebrow>Our purpose</Eyebrow>
          <Headline className="mt-6">We want to make the student journey less confusing.</Headline>
          <p className="mt-8 max-w-lg text-lg leading-relaxed text-foreground/80">
            Students often make decisions about their education and careers with limited exposure to
            real-world experiences. These conversations are our way of opening that up.
          </p>
        </Reveal>

        <Reveal className="lg:col-span-5 lg:col-start-8">
          <p className="eyebrow text-muted-foreground">What we hope students take away</p>
          <ol className="mt-6 border-t border-foreground">
            {GAINS.map((gain, index) => (
              <li key={gain} className="flex gap-6 border-b border-border py-5">
                <span className="eyebrow w-6 shrink-0 pt-1.5 text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-lg leading-snug">{gain}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
