"use client";

import { Button } from "@/shared/ui/button";
import type {
  StorefrontService,
  StorefrontServiceAddon,
} from "@/features/Services/types/services";
import { ServiceFeaturesList } from "@/features/Services/ui/service-features-list";
import { BookingFlow } from "@/features/Services/ui/booking-flow";
import type { BookingTermsConfig } from "@/features/Services/config/booking-terms";
import type { StorefrontTeamMember } from "@/features/Services/types/booking-profile";
import { formatServicePrice } from "@/features/Services/ui/service-card";

export function ServiceBookingClient({
  service,
  addons = [],
  storeName,
  terms,
  staff,
}: {
  service: StorefrontService;
  addons?: StorefrontServiceAddon[];
  storeName: string;
  terms?: BookingTermsConfig;
  staff?: StorefrontTeamMember[];
}) {
  const hasDeposit = !!service.depositPercent;

  return (
    <div className="mx-auto w-[95%] max-w-6xl pt-14 pb-12 md:pb-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Info column */}
        <div>
          <h1 className="font-heading text-3xl md:text-4xl font-normal text-foreground">
            {service.name}
          </h1>

          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-semibold text-primary">
              {formatServicePrice(service)}
            </span>
            {service.priceSuffix && service.pricingType !== "custom" && (
              <span className="text-base text-muted-foreground">
                {service.priceSuffix}
              </span>
            )}
          </div>

          <p className="mt-2 text-base text-muted-foreground">
            {service.durationMinutes} min
            {hasDeposit ? ` · ${service.depositPercent}% deposit` : ""}
          </p>

          {service.description && (
            <p className="mt-5 max-w-prose text-lg leading-relaxed text-foreground md:text-xl">
              {service.description}
            </p>
          )}

          {service.featuresHtml && (
            <ServiceFeaturesList
              featuresHtml={service.featuresHtml}
              className="mt-6 space-y-2 text-lg text-foreground"
            />
          )}
        </div>

        {/* Booking column */}
        <div className="lg:sticky lg:top-8 lg:self-start">
          {!service.isBookableOnline ? (
            <div className="rounded-lg border p-6 text-center">
              <p className="text-base text-foreground">
                This service isn&apos;t bookable online yet.
              </p>
              <Button asChild variant="pill" className="mt-4">
                <a href={`/contact?service=${service.slug}`}>Enquire now</a>
              </Button>
            </div>
          ) : (
            <BookingFlow
              service={service}
              addons={addons}
              storeName={storeName}
              terms={terms}
              staff={staff}
            />
          )}
        </div>
      </div>
    </div>
  );
}
