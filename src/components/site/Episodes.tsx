import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Play } from "lucide-react";

import { playlistIdFromUrl, safeHttpUrl, type SiteSettings } from "@/lib/site-content";
import { getEpisodes } from "@/lib/site-content.functions";
import { AccentLast, CtaLink, Glow, Headline, SlideLabel, container, slide } from "./primitives";

/**
 * YouTube's player only runs with access to its own origin's storage, so it cannot be a
 * sandboxed iframe in the markup. The frame is added once the page is in the browser.
 */
function YouTubePlayer({ src }: { src: string }) {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = holder.current;
    if (!node) return undefined;
    const frame = document.createElement("iframe");
    frame.src = src;
    frame.title = "College Matters episodes on YouTube";
    frame.loading = "lazy";
    frame.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.className = "size-full border-0";
    node.append(frame);
    return () => frame.remove();
  }, [src]);

  return (
    <div
      ref={holder}
      className="aspect-video w-full overflow-hidden rounded-2xl border border-border bg-card"
    />
  );
}

/** The brief asks for a handful of previews, not the whole playlist. */
const MAX_PREVIEWS = 4;

export function Episodes({ settings }: { settings: SiteSettings }) {
  const playlistId = playlistIdFromUrl(settings.youtube_playlist_url);
  const playlistUrl = safeHttpUrl(settings.youtube_playlist_url);
  const fetchEpisodes = useServerFn(getEpisodes);
  const { data: episodes = [] } = useQuery({
    queryKey: ["episodes", playlistId],
    queryFn: () => fetchEpisodes({ data: { playlistId: playlistId ?? "" } }),
    enabled: playlistId !== null,
    staleTime: 10 * 60_000,
  });
  const [selected, setSelected] = useState<string | null>(null);
  const playerRef = useRef<HTMLDivElement>(null);

  const embedSrc =
    playlistId === null
      ? null
      : selected === null
        ? `https://www.youtube.com/embed/videoseries?list=${playlistId}`
        : `https://www.youtube.com/embed/${selected}?list=${playlistId}&autoplay=1`;

  return (
    <section
      id="episodes"
      data-slide="3"
      className={`${slide} border-t border-border bg-background`}
    >
      <Glow />
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SlideLabel>03 / Previous episodes</SlideLabel>
            <Headline className="mt-5 max-w-4xl text-[clamp(1.75rem,3.4vw,2.75rem)]">
              <AccentLast text="Real people. Real experiences. Real conversations." />
            </Headline>
          </div>
          {playlistUrl !== null && (
            <CtaLink href={playlistUrl} external>
              Watch all episodes
            </CtaLink>
          )}
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
          {embedSrc !== null && (
            <div ref={playerRef} className="scroll-mt-28">
              <YouTubePlayer src={embedSrc} />
            </div>
          )}

          {episodes.length > 0 && (
            <div className="relative min-w-0">
              <ul
                aria-label="Episodes"
                className="flex gap-3 overflow-x-auto pb-2 lg:absolute lg:inset-0 lg:flex-col lg:overflow-hidden lg:pb-0"
              >
                {episodes.slice(0, MAX_PREVIEWS).map((episode) => (
                  <li key={episode.id} className="w-52 shrink-0 lg:w-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(episode.id);
                        playerRef.current?.scrollIntoView({ block: "nearest" });
                      }}
                      aria-pressed={selected === episode.id}
                      className="group flex w-full cursor-pointer flex-col gap-3 rounded-xl border border-border bg-card p-2 text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-primary lg:flex-row lg:items-center"
                    >
                      <span className="relative block aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-secondary lg:w-28">
                        <img
                          src={`https://i.ytimg.com/vi/${episode.id}/mqdefault.jpg`}
                          alt=""
                          loading="lazy"
                          width={320}
                          height={180}
                          className="size-full object-cover"
                        />
                        <span className="absolute bottom-1.5 left-1.5 inline-flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Play aria-hidden="true" className="size-3 fill-current" />
                        </span>
                      </span>
                      <span className="line-clamp-3 min-w-0 px-1 pb-1 text-[0.8125rem] leading-snug text-muted-foreground group-hover:text-foreground lg:p-0">
                        <span className="sr-only">Play episode: </span>
                        {episode.title}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
