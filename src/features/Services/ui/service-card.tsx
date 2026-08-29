import Link from "next/link";
import Image from "next/image";
import { Button } from "@/shared/ui/button";
import type { StorefrontService } from "@/features/Services/types/services";
import { ServiceFeaturesList } from "@/features/Services/ui/service-features-list";
import { formatMoneyFromMinor } from "@/shared/utils/format-money";

const CARD_FEATURES_LIMIT = 4;

// Whole-pound/dollar/etc amounts drop the trailing ".00" — "£80" reads
// cleaner on a price list than "£80.00"; a genuine fractional amount
// (e.g. deposits, per-person add-ons) still shows its cents.
function trimWholeAmount(amount: string) {
  return amount.replace(/([.,])00(?=\D*$)/, "");
}

export function formatServicePrice(service: StorefrontService) {
  if (service.pricingType === "custom" || service.priceMinor === null) {
    return "Enquire";
  }

  const amount = trimWholeAmount(
    formatMoneyFromMinor(service.priceMinor, service.currency),
  );

  if (service.pricingType === "perPerson") return `${amount} / person`;
  if (service.pricingType === "fromPrice") return `From ${amount}`;
  return amount;
}

// With an image on the card, space is tighter — keep the teaser short.
// No image means the text block has the whole card to itself, so it can
// say more.
const CARD_DESCRIPTION_WORD_LIMIT_WITH_IMAGE = 14;
const CARD_DESCRIPTION_WORD_LIMIT_NO_IMAGE = 30;

// Cards are a teaser, not the full pitch — the service detail page still
// shows the complete description. Truncating by word (not character)
// avoids cutting mid-word.
function truncateWords(text: string, limit: number) {
  const words = text.trim().split(/\s+/);
  if (words.length <= limit) return text;
  return `${words.slice(0, limit).join(" ")}…`;
}

function PriceBlock({ service }: { service: StorefrontService }) {
  return (
    <div className="flex shrink-0 items-baseline gap-1.5">
      <span className="text-xl font-semibold text-primary sm:text-2xl">
        {formatServicePrice(service)}
      </span>
      {service.priceSuffix && service.pricingType !== "custom" && (
        <span className="text-sm text-muted-foreground">
          {service.priceSuffix}
        </span>
      )}
    </div>
  );
}

function BookButton({ service }: { service: StorefrontService }) {
  return service.isBookableOnline ? (
    <Link href={`/services/${service.slug}`} className="mt-auto pt-4">
      <Button variant="pill" className="w-full">
        Book now
      </Button>
    </Link>
  ) : (
    <Link href={`/contact?service=${service.slug}`} className="mt-auto pt-4">
      <Button variant="pill" className="w-full">
        Enquire now
      </Button>
    </Link>
  );
}

// Shared card markup for a real, DB-backed service — used by both the
// /services catalog grid and the homepage's featuredServices teaser, so
// the two never visually drift from each other.
//
// Two structurally different layouts:
// - Mobile: a row — image on the left with real room to breathe (not a
//   tiny capped thumbnail), name on top with the price beside it,
//   description below (mirrors a printed price-list layout).
// - Desktop (sm+): image full-width on top (object-top keeps a face/
//   subject from being cropped off the top of the photo), with the info
//   block below it laid out as its own row — name and price side by side.
export function ServiceCard({ service }: { service: StorefrontService }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-background">
      {/* Mobile layout */}
      <div className="flex gap-4 p-4 sm:hidden">
        {service.imageUrl && (
          <div className="relative h-36 w-32 shrink-0 overflow-hidden rounded-md">
            <Image
              src={service.imageUrl}
              alt={service.name}
              fill
              className="object-cover object-top"
            />
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-3">
            <h4 className="font-heading text-xl font-normal text-foreground">
              {service.name}
            </h4>
            <PriceBlock service={service} />
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            {service.durationMinutes} min
            {service.depositPercent
              ? ` · ${service.depositPercent}% deposit`
              : ""}
          </p>

          {service.description && (
            <p className="mt-2 text-sm text-foreground">
              {truncateWords(
                service.description,
                service.imageUrl
                  ? CARD_DESCRIPTION_WORD_LIMIT_WITH_IMAGE
                  : CARD_DESCRIPTION_WORD_LIMIT_NO_IMAGE,
              )}
            </p>
          )}
        </div>
      </div>

      {service.featuresHtml && (
        <div className="px-4 sm:hidden">
          <ServiceFeaturesList
            featuresHtml={service.featuresHtml}
            limit={CARD_FEATURES_LIMIT}
            className="space-y-2 text-sm text-foreground"
          />
        </div>
      )}

      <div className="px-4 pb-4 sm:hidden">
        <BookButton service={service} />
      </div>

      {/* Desktop layout */}
      <div className="hidden sm:flex sm:h-full sm:flex-col">
        {service.imageUrl && (
          <div className="relative h-56 w-full bg-muted">
            <Image
              src={service.imageUrl}
              alt={service.name}
              fill
              className="object-cover object-top"
            />
          </div>
        )}

        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-start justify-between gap-3">
            <h4 className="font-heading text-2xl font-normal text-foreground">
              {service.name}
            </h4>
            <PriceBlock service={service} />
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            {service.durationMinutes} min
            {service.depositPercent
              ? ` · ${service.depositPercent}% deposit`
              : ""}
          </p>

          {service.description && (
            <p className="mt-2 text-base text-foreground">
              {truncateWords(
                service.description,
                service.imageUrl
                  ? CARD_DESCRIPTION_WORD_LIMIT_WITH_IMAGE
                  : CARD_DESCRIPTION_WORD_LIMIT_NO_IMAGE,
              )}
            </p>
          )}

          {service.featuresHtml && (
            <ServiceFeaturesList
              featuresHtml={service.featuresHtml}
              limit={CARD_FEATURES_LIMIT}
              className="mt-3 space-y-2 text-base text-foreground"
            />
          )}

          <BookButton service={service} />
        </div>
      </div>
    </div>
  );
}
