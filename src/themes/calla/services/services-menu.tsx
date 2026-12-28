import Image from "next/image";
import Link from "next/link";
import type {
  StorefrontService,
  StorefrontServiceCategory,
} from "@/features/Services/types/services";
import { formatServicePrice } from "@/features/Services/ui/service-card";
import { formatDuration } from "@/features/Services/lib/format-duration";
import { SampleTag } from "@/features/preview/sample-tag";

const UNCATEGORISED = "__other__";

function subLine(service: StorefrontService) {
  const parts = [formatDuration(service.durationMinutes)];
  const desc = service.description?.trim();
  if (desc) {
    parts.push(desc.length > 70 ? `${desc.slice(0, 67).trimEnd()}…` : desc);
  }
  if (service.depositPercent) parts.push(`${service.depositPercent}% deposit`);
  return parts.join(" · ");
}

/** Active services grouped under their categories, in the merchant's order. */
export function groupServices(
  services: StorefrontService[],
  categories: StorefrontServiceCategory[],
) {
  const active = services
    .filter((s) => s.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const byCategory = new Map<string, StorefrontService[]>();
  for (const s of active) {
    const key = s.categoryId ?? UNCATEGORISED;
    byCategory.set(key, [...(byCategory.get(key) ?? []), s]);
  }

  return [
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
}

/**
 * Suku's services as a price menu: two columns of categories, each service
 * a small photo when it has one, a name and its price, with how long it
 * takes and a line about it. Each row opens the service to book.
 */
export function ServicesMenu({
  services,
  categories,
  limit,
  withId,
}: {
  services: StorefrontService[];
  categories: StorefrontServiceCategory[];
  /** Services per category; the homepage shows a few, /services all. */
  limit?: number;
  /** A team member to have chosen when the service opens. */
  withId?: string;
}) {
  const groups = groupServices(services, categories);
  if (!groups.length) return null;

  return (
    <div className="grid gap-x-14 gap-y-12 md:grid-cols-2">
      {groups.map((group) => (
        <div key={group.id}>
          {group.name ? (
            <p className="border-b border-foreground pb-3 text-[17px] font-semibold">
              {group.name}
            </p>
          ) : null}
          {(limit ? group.items.slice(0, limit) : group.items).map((s) => (
            <Link
              key={s.id}
              href={`/services/${s.slug}${withId ? `?with=${withId}` : ""}`}
              className="group flex items-center gap-4 border-b border-border py-4 md:gap-5"
            >
              {s.imageUrl ? (
                <span className="relative block size-19 shrink-0 overflow-hidden bg-muted md:size-22">
                  <Image
                    src={s.imageUrl}
                    alt=""
                    fill
                    sizes="88px"
                    className="object-cover"
                  />
                </span>
              ) : null}
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="font-heading text-[21px] leading-tight underline-offset-4 group-hover:underline md:text-[25px]">
                    {s.name}
                    <SampleTag of={s} inline />
                  </span>
                  <span className="text-[17px] font-semibold">
                    {formatServicePrice(s)}
                  </span>
                </span>
                <span className="mt-1 block text-[16px] leading-normal text-muted-foreground">
                  {subLine(s)}
                </span>
              </span>
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}
