import type { FeaturedServicesSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { listServices } from "@/features/Services/actions/services";
import { ServiceCard } from "@/features/Services/ui/service-card";
import { Button } from "@/shared/ui/button";
import Link from "next/link";

// Merchant-curated homepage teaser for real services — replaces the old
// static pricingCards.tiers. No batch-by-id endpoint exists on the
// backend (and doesn't need one — see services.ts): the full active-
// services list is already cached (60s ISR + a versioned server-side
// cache), so filtering/ordering by the merchant's picks here is
// effectively free and avoids fragmenting that cache across every
// distinct id combination a store might configure.
export default async function FeaturedServicesSection({
  config,
}: {
  config: FeaturedServicesSectionV1;
}) {
  if (config?.enabled === false) return null;
  if (!config?.services?.length) return null;

  const allServices = await listServices();
  if (!allServices.length) return null;

  const byId = new Map(allServices.map((s) => [s.id, s]));
  const picked = config.services
    .map((pick) => byId.get(pick.serviceId))
    .filter((s): s is NonNullable<typeof s> => !!s && s.isActive);

  if (!picked.length) return null;

  const columns = config.layout?.columns ?? 4;
  const columnsClass =
    columns === 2
      ? "sm:grid-cols-2"
      : columns === 3
        ? "sm:grid-cols-2 lg:grid-cols-3"
        : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <section className="w-[95%] mx-auto py-16 md:py-20">
      {(config.eyebrow || config.title || config.subtitle) && (
        <div className="mb-12 max-w-2xl">
          {config.eyebrow && (
            <h2 className="font-heading text-3xl md:text-4xl font-normal text-primary">
              {config.eyebrow}
            </h2>
          )}
          {config.title && (
            <h3 className="font-heading text-3xl md:text-4xl font-normal text-foreground">
              {config.title}
            </h3>
          )}
          {config.subtitle && (
            <p className="mt-4 border-l-2 border-primary pl-4 text-lg text-muted-foreground">
              {config.subtitle}
            </p>
          )}
        </div>
      )}

      <div className={`grid grid-cols-1 gap-6 ${columnsClass}`}>
        {picked.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>

      {config.ctaLabel && config.ctaHref && (
        <div className="mt-10 flex justify-center">
          <Link href={config.ctaHref}>
            <Button variant="pill">{config.ctaLabel}</Button>
          </Link>
        </div>
      )}
    </section>
  );
}
