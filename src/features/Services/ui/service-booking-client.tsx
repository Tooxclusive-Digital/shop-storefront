"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import type {
  StorefrontService,
  StorefrontServiceAddon,
} from "@/features/Services/types/services";
import { ServiceFeaturesList } from "@/features/Services/ui/service-features-list";
import { BookingModal } from "@/features/Services/ui/booking-modal";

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

export function ServiceBookingClient({
  service,
  addons = [],
}: {
  service: StorefrontService;
  addons?: StorefrontServiceAddon[];
}) {
  const [modalOpen, setModalOpen] = useState(false);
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
            {hasDeposit ? ` · ${service.depositPercent}% deposit` : ""}
          </p>

          {service.description && (
            <p className="mt-4 text-base text-foreground">
              {service.description}
            </p>
          )}

          {service.featuresHtml && (
            <ServiceFeaturesList
              featuresHtml={service.featuresHtml}
              className="mt-6 space-y-2 text-base text-foreground"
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
            <div className="rounded-lg border p-6 text-center">
              <p className="text-base text-foreground">
                Choose a time that works for you and we&apos;ll hold your
                slot.
              </p>
              <Button
                variant="pill"
                className="mt-4 w-full"
                onClick={() => setModalOpen(true)}
              >
                Book now
              </Button>
            </div>
          )}
        </div>
      </div>

      <BookingModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        service={service}
        addons={addons}
      />
    </div>
  );
}
