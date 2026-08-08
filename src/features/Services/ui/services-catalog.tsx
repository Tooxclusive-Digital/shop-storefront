import Link from "next/link";
import { Button } from "@/shared/ui/button";
import type { StorefrontService } from "@/features/Services/types/services";

function formatPrice(service: StorefrontService) {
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

// Real DB-backed replacement for the static pricingCards config section —
// same visual card shape as PricingCardsSection (themes/modave/home/blocks/
// pricing-cards), but reading real services with real pricing, duration,
// and deposit info instead of merchant-authored tiers.
export function ServicesCatalog({
  services,
}: {
  services: StorefrontService[];
}) {
  if (!services.length) return null;

  return (
    <section className="w-[95%] mx-auto py-16 md:py-20">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <div
            key={service.id}
            className="flex flex-col rounded-lg border border-border bg-background p-8"
          >
            <h4 className="font-heading text-3xl font-normal text-foreground">
              {service.name}
            </h4>

            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold text-primary">
                {formatPrice(service)}
              </span>
              {service.priceSuffix && service.pricingType !== "custom" && (
                <span className="text-base text-muted-foreground">
                  {service.priceSuffix}
                </span>
              )}
            </div>

            <p className="mt-2 text-sm text-muted-foreground">
              {service.durationMinutes} min
              {service.depositPercent
                ? ` · ${service.depositPercent}% deposit`
                : ""}
            </p>

            {service.description && (
              <p className="mt-4 text-base text-foreground">
                {service.description}
              </p>
            )}

            {service.featuresHtml && (
              <div
                className="mt-6 flex-1 space-y-2 text-lg text-foreground [&_ul]:space-y-2 [&_li]:flex [&_li]:items-start [&_li]:gap-2"
                dangerouslySetInnerHTML={{ __html: service.featuresHtml }}
              />
            )}

            {service.isBookableOnline ? (
              <Link href={`/services/${service.slug}`} className="mt-8">
                <Button variant="pill" className="w-full">
                  Book now
                </Button>
              </Link>
            ) : (
              <Link href={`/contact?service=${service.slug}`} className="mt-8">
                <Button variant="pill" className="w-full">
                  Enquire now
                </Button>
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
