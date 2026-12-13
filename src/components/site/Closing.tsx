import { Link } from "@tanstack/react-router";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  safeHttpUrl,
  splitParagraphs,
  type ContentItem,
  type SiteSettings,
} from "@/lib/site-content";
import { CtaLink, Eyebrow, Headline, container } from "./primitives";
import { Reveal } from "./Reveal";
import { Wordmark } from "./SiteNav";

export function Faq({ faqs }: { faqs: ContentItem[] }) {
  return (
    <section id="faq" className="bg-background py-24 md:py-36">
      <div className={`${container} grid gap-14 lg:grid-cols-12 lg:gap-10`}>
        <div className="lg:col-span-4">
          <Eyebrow>FAQ</Eyebrow>
          <Headline className="mt-6">Questions, answered.</Headline>
        </div>
        <Accordion
          type="single"
          collapsible
          className="border-t border-foreground lg:col-span-7 lg:col-start-6"
        >
          {faqs.map((faq) => (
            <AccordionItem key={faq.id} value={faq.id} className="border-border">
              <AccordionTrigger className="py-6 font-display text-2xl font-normal hover:no-underline md:text-[1.75rem]">
                {faq.title}
              </AccordionTrigger>
              <AccordionContent className="max-w-2xl pb-8 text-base leading-relaxed text-foreground/75">
                {faq.body}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="bg-card py-28 md:py-44">
      <Reveal className={`${container} text-center`}>
        <h2 className="headline mx-auto max-w-6xl text-[clamp(2.75rem,8vw,8rem)]">
          You never know who needs to hear your story.
        </h2>
        <div className="mx-auto mt-10 max-w-xl space-y-3 text-lg leading-relaxed text-foreground/80">
          <p>One conversation could help a student make a better decision about their future.</p>
          <p>Have something worth sharing? We&rsquo;d love to hear from you.</p>
        </div>
        <div className="mt-12">
          <CtaLink href="#apply">Become a guest</CtaLink>
        </div>
        <p className="eyebrow mt-8 text-muted-foreground">
          Free participation. Meaningful conversations. Real experiences.
        </p>
      </Reveal>
    </section>
  );
}

export function SiteFooter({ settings, preview }: { settings: SiteSettings; preview: boolean }) {
  const youtube = safeHttpUrl(settings.youtube_playlist_url);
  const instagram = safeHttpUrl(settings.instagram_url);
  const contact = splitParagraphs(settings.contact_information).flat();
  const linkClass = "underline-offset-4 hover:text-foreground hover:underline";

  return (
    <footer className="dark bg-background py-16 text-foreground">
      <div className={`${container} grid gap-12 md:grid-cols-12`}>
        <div className="md:col-span-5">
          <Wordmark settings={settings} />
          <p className="eyebrow mt-4 text-muted-foreground">A podcast by College Fixers.</p>
          <p className="mt-6 max-w-sm leading-relaxed text-muted-foreground">
            Real people sharing real experiences, so students can make better-informed decisions
            about colleges, branches and careers.
          </p>
        </div>

        <div className="md:col-span-3 md:col-start-7">
          <p className="eyebrow text-muted-foreground">Follow</p>
          <ul className="mt-5 space-y-3 text-muted-foreground">
            {youtube !== null && (
              <li>
                <a href={youtube} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  YouTube playlist
                </a>
              </li>
            )}
            {instagram !== null && (
              <li>
                <a href={instagram} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Instagram
                </a>
              </li>
            )}
          </ul>
        </div>

        {contact.length > 0 && (
          <div className="md:col-span-3">
            <p className="eyebrow text-muted-foreground">Contact</p>
            <ul className="mt-5 space-y-3 text-muted-foreground">
              {contact.map((line) => (
                <li key={line} className="break-words">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div
        className={`${container} mt-16 flex flex-col gap-3 border-t border-border pt-8 text-sm text-muted-foreground sm:flex-row sm:justify-between`}
      >
        <p>
          &copy; {settings.podcast_name || "College Matters"}, a podcast by College Fixers. All
          rights reserved.
        </p>
        {preview ? (
          <span>Privacy Policy</span>
        ) : (
          <Link to="/privacy" className={linkClass}>
            Privacy Policy
          </Link>
        )}
      </div>
    </footer>
  );
}
