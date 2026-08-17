import { AlertTriangle } from "lucide-react";
import { Breadcrumb } from "@/shared/seo/breadcrumb";
import { BookingTermsBody } from "@/features/Services/ui/booking-terms-body";
import type { BookingTermsConfig } from "@/features/Services/config/booking-terms";

/**
 * Booking Terms & Conditions page (/pages/booking-tos).
 *
 * Kept alongside the modal because the booking confirmation email needs a
 * real URL to link to — an email can't open a dialog — and because a terms
 * page should be linkable and indexable.
 *
 * Content comes from the store config (pages.services.bookingTerms), the
 * same source the modal reads, so the two can't drift. Store-agnostic: the
 * merchant name comes from config rather than being hardcoded (unlike the
 * retail /policies/* pages, which bake in one brand).
 */
export function BookingTermsClient({
  storeName,
  terms,
}: {
  storeName: string;
  terms?: BookingTermsConfig;
}) {
  const isDraft = !terms?.html?.trim();

  return (
    <div className="mx-auto w-[90%] max-w-3xl py-8 md:py-12">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Booking Terms" },
        ]}
      />

      <header className="mb-8">
        <h1 className="font-heading text-3xl font-normal text-foreground md:text-4xl">
          Booking Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          How appointments with {storeName} are booked, changed and cancelled.
        </p>
      </header>

      {/* Only shown while falling back to in-code placeholder terms. */}
      {isDraft && (
        <div className="mb-8 flex items-start gap-3 border border-amber-300 bg-amber-50 p-4">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden
          />
          <p className="text-lg leading-relaxed text-amber-900">
            <strong>Draft:</strong> these are generic placeholder terms
            provided as a starting point. Highlighted values still need to be
            confirmed before they are treated as binding.
          </p>
        </div>
      )}

      <BookingTermsBody terms={terms} storeName={storeName} size="lg" />
    </div>
  );
}
