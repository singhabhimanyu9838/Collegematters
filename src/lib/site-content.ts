// Shapes of the editable website content, shared by the public site and the admin editor.

export interface SiteSettings {
  podcast_name: string;
  tagline: string;
  hero_heading: string;
  hero_description: string;
  podcast_about: string;
  mission: string;
  vision: string;
  founder_story: string;
  youtube_playlist_url: string;
  instagram_url: string;
  contact_information: string;
  logo_url: string;
}

export const CONTENT_SECTIONS = ["topic", "guest_category", "benefit", "faq"] as const;
export type ContentSection = (typeof CONTENT_SECTIONS)[number];

export interface ContentItem {
  id: string;
  title: string;
  body: string;
  items: string[];
}

export interface SiteContent {
  settings: SiteSettings;
  topics: ContentItem[];
  guestCategories: ContentItem[];
  benefits: ContentItem[];
  faqs: ContentItem[];
}

export const EMPTY_SETTINGS: SiteSettings = {
  podcast_name: "College Matters",
  tagline: "",
  hero_heading: "",
  hero_description: "",
  podcast_about: "",
  mission: "",
  vision: "",
  founder_story: "",
  youtube_playlist_url: "",
  instagram_url: "",
  contact_information: "",
  logo_url: "",
};

export function toStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is string => typeof entry === "string");
}

/** Blank-line separated text into paragraphs; each paragraph keeps its own lines. */
export function splitParagraphs(text: string): string[][] {
  return text
    .split(/\n\s*\n/)
    .map((block) =>
      block
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
    )
    .filter((lines) => lines.length > 0);
}

const PLAYLIST_ID = /^[A-Za-z0-9_-]{10,64}$/;

/** The playlist id from a YouTube playlist link, or null when the link has none. */
export function playlistIdFromUrl(url: string): string | null {
  const match = /[?&]list=([A-Za-z0-9_-]+)/.exec(url);
  const id = match?.[1];
  return id !== undefined && PLAYLIST_ID.test(id) ? id : null;
}

export function isPlaylistId(value: string): boolean {
  return PLAYLIST_ID.test(value);
}

/** Only http(s) links are ever rendered as links. */
export function safeHttpUrl(url: string): string | null {
  const trimmed = url.trim();
  return /^https?:\/\/\S+$/i.test(trimmed) ? trimmed : null;
}

export interface Episode {
  id: string;
  title: string;
}
