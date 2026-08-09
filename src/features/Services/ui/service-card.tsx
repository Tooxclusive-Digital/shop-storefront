import Link from "next/link";
import { Button } from "@/shared/ui/button";
import type { StorefrontService } from "@/features/Services/types/services";
import { ServiceFeaturesList } from "@/features/Services/ui/service-features-list";

const CARD_FEATURES_LIMIT = 4;

export function formatServicePrice(service: StorefrontService) {
  if (service.pricingType === "custom" || service.priceMinor === null) {
    return "Enquire";
  }

  const amount = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: service.currency,
    minimumFractionDigits: 2,
  }).format(service.priceMinor / 100);

  if (service.pricingType === "perPerson") return `${amount} / person`;
  if (service.pricingType === "fromPrice") return `From ${amount}`;
  return amount;
}

// Shared card markup for a real, DB-backed service — used by both the
// /services catalog grid and the homepage's featuredServices teaser, so
// the two never visually drift from each other.
export function ServiceCard({ service }: { service: StorefrontService }) {
  return (
    <div className="flex flex-col rounded-lg border border-border bg-background p-8">
      <h4 className="font-heading text-3xl font-normal text-foreground">
        {service.name}
      </h4>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-4xl font-semibold text-primary">
          {formatServicePrice(service)}
        </span>
        {service.priceSuffix && service.pricingType !== "custom" && (
          <span className="text-base text-muted-foreground">
            {service.priceSuffix}
          </span>
        )}
      </div>

      <p className="mt-2 text-sm text-muted-foreground">
        {service.durationMinutes} min
        {service.depositPercent ? ` · ${service.depositPercent}% deposit` : ""}
      </p>

      {service.description && (
        <p className="mt-4 text-base text-foreground">{service.description}</p>
      )}

      {service.featuresHtml && (
        <ServiceFeaturesList
          featuresHtml={service.featuresHtml}
          limit={CARD_FEATURES_LIMIT}
          className="mt-6 space-y-2 text-base text-foreground"
        />
      )}

      {/* mt-auto (not flex-1 on the content above) so the button pins to
          the card's bottom regardless of which optional content is
          present — keeps every card in a grid row bottom-aligned. */}
      {service.isBookableOnline ? (
        <Link href={`/services/${service.slug}`} className="mt-auto pt-8">
          <Button variant="pill" className="w-full">
            Book now
          </Button>
        </Link>
      ) : (
        <Link href={`/contact?service=${service.slug}`} className="mt-auto pt-8">
          <Button variant="pill" className="w-full">
            Enquire now
          </Button>
        </Link>
      )}
    </div>
  );
}
