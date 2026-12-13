import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Play } from "lucide-react";

import { playlistIdFromUrl, safeHttpUrl, type SiteSettings } from "@/lib/site-content";
import { getEpisodes } from "@/lib/site-content.functions";
import { CtaLink, Eyebrow, Headline, container } from "./primitives";
import { Reveal } from "./Reveal";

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

  return <div ref={holder} className="aspect-video w-full bg-card" />;
}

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
    <section id="episodes" className="dark bg-background py-24 text-foreground md:py-36">
      <div className={container}>
        <Reveal>
          <Eyebrow>Previous episodes</Eyebrow>
          <Headline className="mt-6 max-w-5xl">
            Real people. Real experiences. Real conversations.
          </Headline>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Take a look at our previous conversations and discover the experiences we&rsquo;re
            bringing to students.
          </p>
        </Reveal>

        {embedSrc !== null && (
          <div ref={playerRef} className="mt-14 scroll-mt-24">
            <YouTubePlayer src={embedSrc} />
          </div>
        )}

        {episodes.length > 0 && (
          <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {episodes.map((episode) => (
              <li key={episode.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(episode.id);
                    playerRef.current?.scrollIntoView({ block: "center" });
                  }}
                  aria-pressed={selected === episode.id}
                  className="group block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  <span className="relative block aspect-video overflow-hidden bg-card">
                    <img
                      src={`https://i.ytimg.com/vi/${episode.id}/hqdefault.jpg`}
                      alt=""
                      loading="lazy"
                      width={480}
                      height={360}
                      className="size-full object-cover opacity-85 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
                    />
                    <span className="absolute bottom-3 left-3 inline-flex size-10 items-center justify-center bg-foreground text-background">
                      <Play aria-hidden="true" className="size-4 fill-current" />
                    </span>
                  </span>
                  <span className="mt-4 block text-base leading-snug text-foreground/90 group-hover:text-foreground">
                    <span className="sr-only">Play episode: </span>
                    {episode.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {playlistUrl !== null && (
          <div className="mt-14">
            <CtaLink href={playlistUrl} external variant="outline">
              Watch all episodes
            </CtaLink>
          </div>
        )}
      </div>
    </section>
  );
}
