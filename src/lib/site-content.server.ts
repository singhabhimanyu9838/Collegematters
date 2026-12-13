import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import {
  EMPTY_SETTINGS,
  toStringList,
  type ContentItem,
  type Episode,
  type SiteContent,
} from "./site-content";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    // Opaque sb_ keys aren't JWTs; send only apikey, not the default Authorization bearer.
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export async function loadSiteContent(): Promise<SiteContent> {
  const supabase = publicClient();
  const [settingsResult, contentResult] = await Promise.all([
    supabase
      .from("website_settings")
      .select(
        "podcast_name, tagline, hero_heading, hero_description, podcast_about, mission, vision, founder_story, youtube_playlist_url, instagram_url, contact_information, logo_url",
      )
      .maybeSingle(),
    supabase
      .from("website_content")
      .select("id, section, title, body, items")
      .order("sort_order", { ascending: true }),
  ]);
  if (settingsResult.error) throw new Error("Could not load website settings");
  if (contentResult.error) throw new Error("Could not load website content");

  const rows = contentResult.data;
  const bySection = (section: string): ContentItem[] =>
    rows
      .filter((row) => row.section === section)
      .map((row) => ({
        id: row.id,
        title: row.title,
        body: row.body,
        items: toStringList(row.items),
      }));

  return {
    settings: settingsResult.data ?? EMPTY_SETTINGS,
    topics: bySection("topic"),
    guestCategories: bySection("guest_category"),
    benefits: bySection("benefit"),
    faqs: bySection("faq"),
  };
}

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
