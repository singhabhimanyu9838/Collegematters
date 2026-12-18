import type { SiteContent } from "@/lib/site-content";
import { Episodes } from "./Episodes";
import { GuestSlide } from "./GuestSlide";
import { Hero } from "./Hero";
import { SiteNav } from "./SiteNav";
import { OurStory } from "./OurStory";

/**
 * The whole public page: four sections, drawn from the editable content. The admin
 * editor renders it with unpublished content and `preview`, which switches the form off.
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
        <OurStory settings={settings} />
        <Episodes settings={settings} />
        <GuestSlide settings={settings} source={source} preview={preview} />
      </main>
    </div>
  );
}
