import { useState, type ChangeEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Eye, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { SitePage } from "@/components/site/SitePage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SiteContent, SiteSettings } from "@/lib/site-content";
import { publishContent, uploadLogo } from "./content-save";
import { ListEditor } from "./ListEditor";

type TextKey = Exclude<keyof SiteSettings, "logo_url">;

const TEXT_FIELDS: { key: TextKey; label: string; rows?: number; hint?: string }[] = [
  { key: "podcast_name", label: "Podcast name" },
  { key: "tagline", label: "Tagline" },
  { key: "hero_heading", label: "Hero headline" },
  { key: "hero_description", label: "Hero description", rows: 5 },
  {
    key: "podcast_about",
    label: "About College Matters",
    rows: 14,
    hint: "Leave a blank line between paragraphs.",
  },
  { key: "mission", label: "Mission", rows: 3 },
  { key: "vision", label: "Vision", rows: 7 },
  {
    key: "founder_story",
    label: "Founder's story",
    rows: 18,
    hint: "Leave a blank line between paragraphs. Short one-line paragraphs are shown large.",
  },
  { key: "youtube_playlist_url", label: "YouTube playlist link" },
  { key: "instagram_url", label: "Instagram link" },
  {
    key: "contact_information",
    label: "Contact details",
    rows: 3,
    hint: "One per line, for example an email address and a phone number.",
  },
];

export function ContentEditor({
  initial,
  onPublished,
}: {
  initial: SiteContent;
  onPublished: () => Promise<unknown>;
}) {
  const [draft, setDraft] = useState(initial);
  const [previewing, setPreviewing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const publish = useMutation({
    mutationFn: () => publishContent(initial, draft),
    onSuccess: async () => {
      toast.success("Published. The website now shows your changes.");
      setPreviewing(false);
      await onPublished();
    },
    onError: () => toast.error("Couldn't publish the changes. Please try again."),
  });

  function setSetting(key: keyof SiteSettings, value: string) {
    setDraft((current) => ({ ...current, settings: { ...current.settings, [key]: value } }));
  }

  async function handleLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      setSetting("logo_url", await uploadLogo(file));
      toast.success("Logo uploaded. Publish to show it on the website.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The logo couldn't be uploaded.");
    } finally {
      setUploading(false);
    }
  }

  const publishButton = (
    <Button onClick={() => publish.mutate()} disabled={publish.isPending}>
      {publish.isPending && <Loader2 aria-hidden="true" className="animate-spin" />}
      Publish changes
    </Button>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Website content</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Nothing changes on the website until you publish.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPreviewing(true)}>
            <Eye aria-hidden="true" />
            Preview
          </Button>
          {publishButton}
        </div>
      </div>

      <fieldset className="space-y-5 border border-border bg-card p-5 md:p-6">
        <legend className="px-2 font-display text-2xl">Brand and text</legend>

        <div className="space-y-2">
          <Label htmlFor="logo-file">Logo</Label>
          <div className="flex flex-wrap items-center gap-4">
            {draft.settings.logo_url ? (
              <img
                src={draft.settings.logo_url}
                alt="Current logo"
                className="h-12 w-auto max-w-[200px] border border-border bg-primary object-contain p-2"
              />
            ) : (
              <span className="text-sm text-muted-foreground">
                No logo yet. The podcast name is shown instead.
              </span>
            )}
            <Input
              id="logo-file"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={uploading}
              onChange={handleLogo}
              className="max-w-xs"
            />
            {draft.settings.logo_url && (
              <Button type="button" variant="ghost" onClick={() => setSetting("logo_url", "")}>
                Remove logo
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            PNG, JPG or WebP under 2 MB. It sits on a black bar, so a light logo works best.
          </p>
        </div>

        {TEXT_FIELDS.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <Label htmlFor={`setting-${field.key}`}>{field.label}</Label>
            {field.rows === undefined ? (
              <Input
                id={`setting-${field.key}`}
                value={draft.settings[field.key]}
                maxLength={500}
                onChange={(event) => setSetting(field.key, event.target.value)}
              />
            ) : (
              <Textarea
                id={`setting-${field.key}`}
                rows={field.rows}
                value={draft.settings[field.key]}
                maxLength={10000}
                onChange={(event) => setSetting(field.key, event.target.value)}
              />
            )}
            {field.hint !== undefined && (
              <p className="text-xs text-muted-foreground">{field.hint}</p>
            )}
          </div>
        ))}
      </fieldset>

      <ListEditor
        name="topic"
        title="Podcast topics"
        titleLabel="Topic"
        bulletsLabel="Points (one per line)"
        items={draft.topics}
        onChange={(topics) => setDraft((current) => ({ ...current, topics }))}
      />
      <ListEditor
        name="guest-category"
        title="Guest categories"
        titleLabel="Category"
        items={draft.guestCategories}
        onChange={(guestCategories) => setDraft((current) => ({ ...current, guestCategories }))}
      />
      <ListEditor
        name="benefit"
        title="Guest benefits"
        titleLabel="Benefit"
        bodyLabel="Description"
        items={draft.benefits}
        onChange={(benefits) => setDraft((current) => ({ ...current, benefits }))}
      />
      <ListEditor
        name="faq"
        title="FAQ"
        titleLabel="Question"
        bodyLabel="Answer"
        items={draft.faqs}
        onChange={(faqs) => setDraft((current) => ({ ...current, faqs }))}
      />

      <div className="flex justify-end">{publishButton}</div>

      {previewing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Preview of unpublished changes"
          className="fixed inset-0 z-50 flex flex-col bg-background"
        >
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
            <p className="text-sm font-medium">Preview: not published yet</p>
            <div className="flex gap-2">
              {publishButton}
              <Button variant="outline" onClick={() => setPreviewing(false)}>
                <X aria-hidden="true" />
                Close preview
              </Button>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <SitePage content={draft} source="preview" preview />
          </div>
        </div>
      )}
    </div>
  );
}
