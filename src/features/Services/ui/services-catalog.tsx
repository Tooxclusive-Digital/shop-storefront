import type { StorefrontService } from "@/features/Services/types/services";
import { ServiceCard } from "@/features/Services/ui/service-card";

// Real DB-backed replacement for the static pricingCards config section —
// same visual card shape as the old PricingCardsSection, but reading real
// services with real pricing, duration, and deposit info instead of
// merchant-authored tiers.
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
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </section>
  );
}
