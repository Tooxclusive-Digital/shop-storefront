import type { PolicyDocumentV1 } from "@/config/types/pages/Policies/policies.types";
import { RichText } from "@/shared/ui/rich-text";
import type { ReactNode } from "react";

/**
 * Renders any legal document. One component for all three pages — they
 * differ only in content, and three near-identical clients meant a
 * styling fix had to be made three times.
 *
 * Layout matches the FAQ page: full container width with the reading
 * column capped inside it, so the page lines up with every other lsahome
 * page rather than starting at a narrower measure.
 *
 * The title is not rendered separately — each document's HTML already
 * opens with its own <h1>, which RichText styles to match the FAQ page.
 */
export function PolicyPage({
  document,
  children,
}: {
  document: PolicyDocumentV1 & { title: string };
  /** Under the document. */
  children?: ReactNode;
}) {
  return (
    <main className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-[95%] max-w-[88rem]">
        {/* max-w-4xl caps the measure: legal copy is long, and full
            container width would run to ~1400px per line. */}
        <div className="max-w-4xl space-y-6">
          {document.sections.map((section, i) => (
            <RichText key={i} html={section} />
          ))}
          {children}
        </div>
      </div>
    </main>
  );
}
