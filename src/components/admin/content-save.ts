import { supabase } from "@/integrations/supabase/client";
import type { ContentItem, ContentSection, SiteContent } from "@/lib/site-content";
import { NEW_PREFIX } from "./ListEditor";

function cleanItems(items: ContentItem[]): ContentItem[] {
  return items
    .map((item) => ({
      ...item,
      title: item.title.trim(),
      body: item.body.trim(),
      items: item.items.map((line) => line.trim()).filter((line) => line.length > 0),
    }))
    .filter((item) => item.title.length > 0);
}

async function saveSection(section: ContentSection, before: ContentItem[], after: ContentItem[]) {
  const kept = new Set(after.map((item) => item.id));
  const removed = before.filter((item) => !kept.has(item.id)).map((item) => item.id);
  if (removed.length > 0) {
    const { error } = await supabase.from("website_content").delete().in("id", removed);
    if (error) throw new Error(error.message);
  }
  const results = await Promise.all(
    after.map((item, index) => {
      const row = {
        section,
        title: item.title,
        body: item.body,
        items: item.items,
        sort_order: index + 1,
      };
      return item.id.startsWith(NEW_PREFIX)
        ? supabase.from("website_content").insert(row)
        : supabase.from("website_content").update(row).eq("id", item.id);
    }),
  );
  const failed = results.find((result) => result.error);
  if (failed?.error) throw new Error(failed.error.message);
}

/** Publishes the edited content: the public website shows it straight away. */
export async function publishContent(before: SiteContent, draft: SiteContent) {
  const { error } = await supabase
    .from("website_settings")
    .update({ ...draft.settings, updated_at: new Date().toISOString() })
    .eq("id", true);
  if (error) throw new Error(error.message);

  await Promise.all([
    saveSection("topic", before.topics, cleanItems(draft.topics)),
    saveSection("guest_category", before.guestCategories, cleanItems(draft.guestCategories)),
    saveSection("benefit", before.benefits, cleanItems(draft.benefits)),
    saveSection("faq", before.faqs, cleanItems(draft.faqs)),
  ]);
}

const LOGO_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

/** Uploads a logo and returns the address the website shows it from. */
export async function uploadLogo(file: File): Promise<string> {
  const extension = LOGO_TYPES[file.type];
  if (extension === undefined) throw new Error("Use a PNG, JPG or WebP image.");
  if (file.size > 2 * 1024 * 1024) throw new Error("The logo must be smaller than 2 MB.");
  const path = `logo/${Date.now()}.${extension}`;
  const { error } = await supabase.storage
    .from("site-assets")
    .upload(path, file, { contentType: file.type });
  if (error) throw new Error("The logo couldn't be uploaded.");
  return `/api/public/site-assets/${path}`;
}
