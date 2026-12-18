import initial from "./initial-content.json";
import { queryOptions } from "@tanstack/react-query";
import { collection, doc, getDoc, getDocs, query, orderBy } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functions } from "./firebase";
import { EMPTY_SETTINGS, toStringList, type SiteContent, type Episode } from "./site-content";

const group = (section: string) =>
  initial.content
    .filter((row) => row.section === section)
    .toSorted((a, b) => a.sort_order - b.sort_order)
    .map((row) => ({ ...row, items: toStringList(row.items) }));
function snapshot(): SiteContent {
  return {
    settings: initial.settings,
    topics: group("topic"),
    guestCategories: group("guest_category"),
    benefits: group("benefit"),
    faqs: group("faq"),
  };
}
export async function loadContent(): Promise<SiteContent> {
  const [settings, content] = await Promise.all([
    getDoc(doc(db, "website_settings", "main")),
    getDocs(query(collection(db, "website_content"), orderBy("sort_order"))),
  ]);
  if (!settings.exists() && content.empty) return snapshot();
  const bySection = (section: string) =>
    content.docs
      .filter((row) => row.get("section") === section)
      .map((row) => ({
        id: row.id,
        title: row.get("title"),
        body: row.get("body"),
        items: toStringList(row.get("items")),
      }));
  return {
    settings: { ...EMPTY_SETTINGS, ...settings.data() },
    topics: bySection("topic"),
    guestCategories: bySection("guest_category"),
    benefits: bySection("benefit"),
    faqs: bySection("faq"),
  };
}
export async function getSiteContent() {
  try {
    return await loadContent();
  } catch (error) {
    console.warn("Using exported public content", error);
    return snapshot();
  }
}
export async function getEpisodes({ data }: { data: { playlistId: string } }) {
  if (import.meta.env.MODE === "vercel") {
    const response = await fetch("/api/college?playlistId=" + encodeURIComponent(data.playlistId));
    if (!response.ok) return [];
    const episodes: Episode[] = await response.json();
    return episodes;
  }
  return (await httpsCallable<typeof data, Episode[]>(functions, "getEpisodes")(data)).data;
}
export const siteContentQuery = queryOptions({
  queryKey: ["site-content"],
  queryFn: () => getSiteContent(),
  staleTime: 60000,
});
