import { db, storage } from "@/lib/firebase";
import { doc, collection, writeBatch, type WriteBatch } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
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

function saveSection(
  batch: WriteBatch,
  section: ContentSection,
  before: ContentItem[],
  after: ContentItem[],
) {
  const kept = new Set(after.map((item) => item.id));
  const removed = before.filter((item) => !kept.has(item.id)).map((item) => item.id);
  const list = collection(db, "website_content");
  for (const id of removed) batch.delete(doc(list, id));
  after.forEach((item, index) => {
    const row = {
      section,
      title: item.title,
      body: item.body,
      items: item.items,
      sort_order: index + 1,
    };
    batch.set(item.id.startsWith(NEW_PREFIX) ? doc(list) : doc(list, item.id), row);
  });
}

/** Publishes the edited content: the public website shows it straight away. */
export async function publishContent(before: SiteContent, draft: SiteContent) {
  const batch = writeBatch(db);
  batch.set(doc(db, "website_settings", "main"), draft.settings);
  saveSection(batch, "topic", before.topics, cleanItems(draft.topics));
  saveSection(batch, "guest_category", before.guestCategories, cleanItems(draft.guestCategories));
  saveSection(batch, "benefit", before.benefits, cleanItems(draft.benefits));
  saveSection(batch, "faq", before.faqs, cleanItems(draft.faqs));
  await batch.commit();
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
  const target = ref(storage, path);
  await uploadBytes(target, file);
  return getDownloadURL(target);
}
