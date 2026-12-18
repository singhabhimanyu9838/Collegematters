import type { Episode } from "./site-content.js";
function decodeEntities(text: string): string {
  return text
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&");
}

/** Real episode ids and titles from YouTube's public playlist feed (latest 15). */
export async function loadEpisodes(playlistId: string): Promise<Episode[]> {
  try {
    const response = await fetch(
      `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`,
    );
    if (!response.ok) return [];
    const xml = await response.text();
    const episodes: Episode[] = [];
    for (const entry of xml.split("<entry>").slice(1)) {
      const id = /<yt:videoId>([A-Za-z0-9_-]{6,20})<\/yt:videoId>/.exec(entry)?.[1];
      const title = /<title>([^<]*)<\/title>/.exec(entry)?.[1];
      if (id !== undefined && title !== undefined) {
        episodes.push({ id, title: decodeEntities(title) });
      }
    }
    return episodes;
  } catch (error) {
    console.error("Could not read the YouTube playlist feed", error);
    return [];
  }
}
