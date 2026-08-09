import type {
  StorefrontService,
  StorefrontServiceCategory,
} from "@/features/Services/types/services";
import { ServiceCard } from "@/features/Services/ui/service-card";

const UNCATEGORIZED_KEY = "__uncategorized__";

function ServiceGrid({ services }: { services: StorefrontService[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service) => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </div>
  );
}

// Real DB-backed replacement for the static pricingCards config section —
// same visual card shape as the old PricingCardsSection, but reading real
// services with real pricing, duration, and deposit info instead of
// merchant-authored tiers. Groups services under their category heading
// (in the category's own sortOrder) when categories exist; falls back to
// one flat grid for stores that haven't set any up yet.
export function ServicesCatalog({
  services,
  categories = [],
}: {
  services: StorefrontService[];
  categories?: StorefrontServiceCategory[];
}) {
  if (!services.length) return null;

  if (!categories.length) {
    return (
      <section className="w-[95%] mx-auto py-16 md:py-20">
        <ServiceGrid services={services} />
      </section>
    );
  }

  const byCategory = new Map<string, StorefrontService[]>();
  for (const service of services) {
    const key = service.categoryId ?? UNCATEGORIZED_KEY;
    const group = byCategory.get(key);
    if (group) group.push(service);
    else byCategory.set(key, [service]);
  }

  const groups = [
    ...categories
      .filter((c) => byCategory.has(c.id))
      .map((c) => ({ id: c.id, name: c.name, services: byCategory.get(c.id)! })),
    ...(byCategory.has(UNCATEGORIZED_KEY)
      ? [
          {
            id: UNCATEGORIZED_KEY,
            name: "Other",
            services: byCategory.get(UNCATEGORIZED_KEY)!,
          },
        ]
      : []),
  ];

  return (
    <section className="w-[95%] mx-auto py-16 md:py-20 space-y-16">
      {groups.map((group) => (
        <div key={group.id}>
          <h2 className="font-heading text-2xl md:text-3xl font-normal text-foreground">
            {group.name}
          </h2>
          <div className="mt-6">
            <ServiceGrid services={group.services} />
          </div>
        </div>
      ))}
    </section>
  );
}
