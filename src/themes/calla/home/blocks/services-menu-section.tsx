import type { ServicesMenuSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import {
  listServiceCategories,
  listServices,
} from "@/features/Services/actions/services";
import { ServiceCards } from "../../services/service-cards";
import { groupServices, ServicesMenu } from "../../services/services-menu";
import { PAGE_SECTION, SectionHeading, WRAP } from "./section-heading";

/** Photo cards fill whole rows of four. */
const ROW = 4;
const MOST = 8;

/**
 * The homepage's services: the ones with photos, as cards. A shop without
 * enough photos for a row gets the price menu instead, a few per category.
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
  const active = services.filter((s) => s.isActive);
  if (!active.length) return null;

  // One from each category in turn, so the first row isn't all one kind.
  const groups = groupServices(services, categories).map((g) =>
    g.items
      .slice(0, config.maxPerCategory || undefined)
      .filter((s) => s.imageUrl),
  );
  const pictured = Array.from(
    { length: Math.max(0, ...groups.map((g) => g.length)) },
    (_, i) => groups.flatMap((g) => g[i] ?? []),
  ).flat();
  const cards = pictured.slice(
    0,
    Math.min(MOST, Math.floor(pictured.length / ROW) * ROW),
  );

  return (
    <section id="services" className={PAGE_SECTION}>
      <div className={WRAP}>
        <SectionHeading
          title={config.title || "What are you booking?"}
          linkLabel={
            config.linkLabel ||
            (active.length > cards.length
              ? `See all ${active.length} services`
              : undefined)
          }
          linkHref={config.linkHref || "/services"}
        />
        {cards.length ? (
          <ServiceCards services={cards} />
        ) : (
          <ServicesMenu
            services={services}
            categories={categories}
            limit={config.maxPerCategory}
          />
        )}
      </div>
    </section>
  );
}
