import {
  buildBookingTermsSections,
  type BookingTermsConfig,
} from "@/features/Services/config/booking-terms";

/**
 * Substitutes {{storeName}} in merchant-authored terms with the store's
 * actual name from config.
 *
 * The token exists so one set of terms works for every merchant on the
 * theme — hardcoding "Emilia Duncan" into the HTML would carry her name
 * into another merchant's legal terms the moment they reuse the config.
 * Escaped before injection: storeName is config data interpolated into an
 * HTML string, so it must not be able to introduce markup.
 */
function renderStoreName(html: string, storeName: string): string {
  const safe = storeName
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  return html.replace(/\{\{\s*storeName\s*\}\}/g, safe);
}

/**
 * Renders the booking terms from whichever source is available.
 *
 * Preferred: a single HTML blob from the store config
 * (pages.services.bookingTerms.html) — one rich-text field the merchant can
 * edit from the admin. Trusted-author HTML; the admin must sanitize on save.
 *
 * Fallback: the generic placeholder sections built in code, so the consent
 * link always opens something even on stores that haven't authored terms.
 *
 * Shared by the modal (booking flow) and the standalone page
 * (/pages/booking-tos, which the confirmation email links to) so the two can
 * never drift.
 */
/**
 * Body text scale. The standalone page reads as a document so it runs
 * larger; the modal stays at base to fit a dialog without excessive
 * scrolling.
 */
const SIZE_CLASSES = {
  base: "prose-base text-base prose-headings:text-xl prose-p:text-base prose-li:text-base",
  lg: "prose-lg text-lg prose-headings:text-2xl prose-p:text-lg prose-li:text-lg",
} as const;

export function BookingTermsBody({
  terms,
  storeName,
  size = "base",
}: {
  terms?: BookingTermsConfig;
  storeName: string;
  size?: keyof typeof SIZE_CLASSES;
}) {
  const sizeClasses = SIZE_CLASSES[size];

  if (terms?.html?.trim()) {
    return (
      <div
        className={`prose max-w-none ${sizeClasses} prose-headings:font-heading prose-headings:font-medium prose-headings:text-foreground prose-p:leading-relaxed prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground [&_mark]:rounded [&_mark]:bg-amber-100 [&_mark]:px-1 [&_mark]:text-amber-900`}
        dangerouslySetInnerHTML={{
          __html: renderStoreName(terms.html, storeName),
        }}
      />
    );
  }

  const sections = buildBookingTermsSections(storeName);

  return (
    <div className="space-y-6">
      {sections.map((section) => (
        <section key={section.heading}>
          <h3
            className={`mb-1.5 font-heading font-medium text-foreground ${
              size === "lg" ? "text-2xl" : "text-xl"
            }`}
          >
            {section.heading}
          </h3>
          <div
            className={`prose max-w-none ${sizeClasses} prose-p:leading-relaxed prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground [&_mark]:rounded [&_mark]:bg-amber-100 [&_mark]:px-1 [&_mark]:text-amber-900`}
            dangerouslySetInnerHTML={{ __html: section.body }}
          />
        </section>
      ))}
    </div>
  );
}
