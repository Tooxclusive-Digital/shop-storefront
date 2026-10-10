import Link from "next/link";
import type { ServicesMenuSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import type { StorefrontService } from "@/features/Services/types/services";
import {
  listServiceCategories,
  listServices,
} from "@/features/Services/actions/services";
import { formatServicePrice } from "@/features/Services/ui/service-card";
import { formatDuration } from "@/features/Services/lib/format-duration";
import { SECTION, SectionHeading, WRAP } from "./section-heading";

const UNCATEGORISED = "__other__";

function subLine(service: StorefrontService) {
  const parts = [formatDuration(service.durationMinutes)];
  const desc = service.description?.trim();
  if (desc)
    parts.push(desc.length > 70 ? `${desc.slice(0, 67).trimEnd()}…` : desc);
  if (service.depositPercent) parts.push(`${service.depositPercent}% deposit`);
  return parts.join(" · ");
}

/**
 * The store's real services as a printed menu: two columns of categories,
 * each service a name, a dotted leader and its price, with duration and a
 * line of description under it. Each row opens the service to book.
 */
export default async function ServicesMenuSection({
  config,
}: {
  config: ServicesMenuSectionV1;
}) {
  if (config.enabled === false) return null;

  const [services, categories] = await Promise.all([
    listServices(),
    listServiceCategories(),
  ]);
  const active = services
    .filter((s) => s.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  if (!active.length) return null;

  const byCategory = new Map<string, StorefrontService[]>();
  for (const s of active) {
    const key = s.categoryId ?? UNCATEGORISED;
    byCategory.set(key, [...(byCategory.get(key) ?? []), s]);
  }

  const groups = [
    ...[...categories]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .filter((c) => byCategory.has(c.id))
      .map((c) => ({ id: c.id, name: c.name, items: byCategory.get(c.id)! })),
    ...(byCategory.has(UNCATEGORISED)
      ? [
          {
            id: UNCATEGORISED,
            // "Other" only when named categories sit beside it.
            name: categories.length ? "Other" : "",
            items: byCategory.get(UNCATEGORISED)!,
          },
        ]
      : []),
  ];

  const limit = config.maxPerCategory;

  return (
    <section id="menu" className={SECTION}>
      <div className={WRAP}>
        <SectionHeading
          title={config.title || "The menu"}
          linkLabel={config.linkLabel}
          linkHref={config.linkHref}
        />
        <div className="grid gap-x-20 gap-y-12 md:grid-cols-2">
          {groups.map((group) => (
            <div key={group.id}>
              {group.name ? (
                <p className="mb-2 text-[13px] uppercase tracking-[0.14em] text-muted-foreground">
                  {group.name}
                </p>
              ) : null}
              {(limit ? group.items.slice(0, limit) : group.items).map((s) => (
                <Link
                  key={s.id}
                  href={`/services/${s.slug}`}
                  className="block border-b border-border py-[18px] hover:opacity-80"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="font-heading text-2xl leading-tight md:text-[30px]">
                      {s.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex-1 -translate-y-1.5 border-b border-dotted border-muted-foreground/60"
                    />
                    <span className="text-[17px] font-medium">
                      {formatServicePrice(s)}
                    </span>
                  </span>
                  <span className="mt-1.5 block text-[15px] leading-normal text-muted-foreground">
                    {subLine(s)}
                  </span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
