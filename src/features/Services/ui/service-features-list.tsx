import { Check } from "lucide-react";

// Tiptap's featuresHtml is opaque rich text — a merchant might write a
// bullet list, or just plain paragraphs, no guaranteed structure. Only
// <li> items get the checkmark + truncation treatment (the "features
// list" case this component exists for); anything else is rendered
// as-is, untruncated, since artificially cutting prose would butcher it.
// Regex extraction (not a full HTML parser) is safe here because this is
// specifically Tiptap's own output, not arbitrary third-party markup.
function extractListItems(html: string): string[] | null {
  const matches = [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
  if (!matches.length) return null;
  return matches.map((m) => m[1].trim());
}

export function ServiceFeaturesList({
  featuresHtml,
  limit,
  className,
}: {
  featuresHtml: string;
  /** Cap the number of <li> items shown, with a "+N more" note. Ignored
   * when the content isn't a bullet list. */
  limit?: number;
  className?: string;
}) {
  const items = extractListItems(featuresHtml);

  if (!items) {
    return (
      <div
        className={className}
        dangerouslySetInnerHTML={{ __html: featuresHtml }}
      />
    );
  }

  const shown = limit ? items.slice(0, limit) : items;
  const remaining = items.length - shown.length;

  return (
    <ul className={className}>
      {shown.map((item, i) => (
        <li key={i} className="flex items-start gap-2">
          <Check className="mt-0.5 size-4 shrink-0 text-primary" />
          <span dangerouslySetInnerHTML={{ __html: item }} />
        </li>
      ))}
      {remaining > 0 && (
        <li className="text-sm text-muted-foreground">
          +{remaining} more
        </li>
      )}
    </ul>
  );
}
