import type { ContentItem } from "@/lib/site-content";
import { Eyebrow, Headline, container } from "./primitives";
import { Reveal } from "./Reveal";

export function Topics({ topics }: { topics: ContentItem[] }) {
  return (
    <section id="topics" className="bg-background py-24 md:py-36">
      <div className={container}>
        <Reveal>
          <Eyebrow>What do we talk about?</Eyebrow>
          <Headline className="mt-6 max-w-5xl">
            Conversations that go beyond the classroom.
          </Headline>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-foreground/80">
            We explore the experiences, decisions and lessons that can help students understand the
            world beyond their textbooks.
          </p>
        </Reveal>

        <ul className="mt-16 grid border-l border-t border-foreground sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic, index) => (
            <li
              key={topic.id}
              className="group border-b border-r border-foreground p-8 transition-colors duration-300 hover:bg-foreground hover:text-background md:p-10"
            >
              <span className="eyebrow opacity-60">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="headline mt-8 text-3xl md:text-4xl">{topic.title}</h3>
              <ul className="mt-8 space-y-2 text-[0.9375rem] leading-relaxed opacity-75">
                {topic.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
