import type { SiteContent } from "@/lib/site-content";
import { About } from "./About";
import { Faq, FinalCta, SiteFooter } from "./Closing";
import { Episodes } from "./Episodes";
import { FounderStory } from "./FounderStory";
import { GuestForm } from "./GuestForm";
import { HowItWorks, WhoCanBeGuest, WhyBeGuest } from "./GuestSections";
import { Hero } from "./Hero";
import { Purpose } from "./Purpose";
import { SiteNav } from "./SiteNav";
import { Topics } from "./Topics";

/**
 * The whole public page, drawn from the editable content. The admin editor renders
 * it with unpublished content and `preview`, which switches the form off.
 */
export function SitePage({
  content,
  source,
  preview = false,
}: {
  content: SiteContent;
  source: string;
  preview?: boolean;
}) {
  const { settings } = content;
  return (
    <div className="bg-background text-foreground antialiased">
      <SiteNav settings={settings} />
      <main>
        <Hero settings={settings} />
        <About settings={settings} />
        <FounderStory settings={settings} />
        <Purpose />
        <Episodes settings={settings} />
        <Topics topics={content.topics} />
        <WhoCanBeGuest categories={content.guestCategories} />
        <WhyBeGuest benefits={content.benefits} />
        <HowItWorks />
        <GuestForm source={source} disabled={preview} />
        <Faq faqs={content.faqs} />
        <FinalCta />
      </main>
      <SiteFooter settings={settings} preview={preview} />
    </div>
  );
}
