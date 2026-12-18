import { Link } from "@tanstack/react-router";

import { safeHttpUrl, splitParagraphs, type SiteSettings } from "@/lib/site-content";
import { GuestForm } from "./GuestForm";
import { AccentLast, Glow, Headline, SlideLabel, container, slide } from "./primitives";

const linkClass = "underline-offset-4 hover:text-foreground hover:underline";

export function GuestSlide({
  settings,
  source,
  preview,
}: {
  settings: SiteSettings;
  source: string;
  preview: boolean;
}) {
  const youtube = safeHttpUrl(settings.youtube_playlist_url);
  const instagram = safeHttpUrl(settings.instagram_url);
  const contact = splitParagraphs(settings.contact_information).flat();

  return (
    <section id="apply" data-slide="4" className={`${slide} border-t border-border bg-background`}>
      <span id="guest" aria-hidden="true" className="absolute top-0" />
      <Glow />
      <div
        className={`${container} grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:gap-16`}
      >
        <div>
          <SlideLabel>04 / Guest application</SlideLabel>
          <Headline className="mt-5">
            <AccentLast text="Let’s have a conversation." />
          </Headline>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Have something meaningful to share with students? We&rsquo;d love to hear from you.
          </p>
        </div>

        <GuestForm source={source} disabled={preview} />
      </div>

      <footer
        className={`${container} mt-14 flex flex-col gap-3 text-sm text-muted-foreground md:flex-row md:flex-wrap md:items-center md:justify-between`}
      >
        <p>
          &copy; {settings.podcast_name.trim() || "College Matters"}, a podcast by College Fixers.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {contact.map((line) => (
            <li key={line} className="break-all">
              {line}
            </li>
          ))}
          {youtube !== null && (
            <li>
              <a href={youtube} target="_blank" rel="noopener noreferrer" className={linkClass}>
                YouTube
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
          <li>
            {preview ? (
              <span>Privacy Policy</span>
            ) : (
              <Link to="/privacy" className={linkClass}>
                Privacy Policy
              </Link>
            )}
          </li>
        </ul>
      </footer>
    </section>
  );
}
