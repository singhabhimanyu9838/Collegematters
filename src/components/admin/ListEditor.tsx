import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ContentItem } from "@/lib/site-content";

export const NEW_PREFIX = "new-";

/** Editor for one list on the site (topics, guest categories, benefits or FAQ). */
export function ListEditor({
  name,
  title,
  titleLabel,
  bodyLabel,
  bulletsLabel,
  items,
  onChange,
}: {
  name: string;
  title: string;
  titleLabel: string;
  bodyLabel?: string;
  bulletsLabel?: string;
  items: ContentItem[];
  onChange: (items: ContentItem[]) => void;
}) {
  function update(index: number, patch: Partial<ContentItem>) {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function move(index: number, by: number) {
    const target = index + by;
    const a = items[index];
    const b = items[target];
    if (!a || !b) return;
    onChange(items.map((item, i) => (i === index ? b : i === target ? a : item)));
  }

  return (
    <fieldset className="space-y-4 border border-border bg-card p-5 md:p-6">
      <legend className="px-2 font-display text-2xl">{title}</legend>
      {items.map((item, index) => (
        <div key={item.id} className="space-y-3 border-b border-border pb-5">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
            <div className="space-y-1.5">
              <Label htmlFor={`${name}-${item.id}-title`}>
                {titleLabel} {index + 1}
              </Label>
              <Input
                id={`${name}-${item.id}-title`}
                value={item.title}
                maxLength={200}
                onChange={(event) => update(index, { title: event.target.value })}
              />
            </div>
            <div className="flex">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Move ${titleLabel.toLowerCase()} ${index + 1} up`}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowUp aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Move ${titleLabel.toLowerCase()} ${index + 1} down`}
                disabled={index === items.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove ${titleLabel.toLowerCase()} ${index + 1}`}
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          </div>
          {bodyLabel !== undefined && (
            <div className="space-y-1.5">
              <Label htmlFor={`${name}-${item.id}-body`}>{bodyLabel}</Label>
              <Textarea
                id={`${name}-${item.id}-body`}
                rows={3}
                value={item.body}
                maxLength={2000}
                onChange={(event) => update(index, { body: event.target.value })}
              />
            </div>
          )}
          {bulletsLabel !== undefined && (
            <div className="space-y-1.5">
              <Label htmlFor={`${name}-${item.id}-bullets`}>{bulletsLabel}</Label>
              <Textarea
                id={`${name}-${item.id}-bullets`}
                rows={6}
                value={item.items.join("\n")}
                onChange={(event) => update(index, { items: event.target.value.split("\n") })}
              />
            </div>
          )}
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          onChange([
            ...items,
            { id: `${NEW_PREFIX}${crypto.randomUUID()}`, title: "", body: "", items: [] },
          ])
        }
      >
        <Plus aria-hidden="true" />
        Add {titleLabel.toLowerCase()}
      </Button>
    </fieldset>
  );
}
