import type { ServicesMenuSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import {
  listServiceCategories,
  listServices,
} from "@/features/Services/actions/services";
import { oneOfEach } from "@/themes/booking/one-of-each";
import { ServiceCards } from "../../services/service-cards";
import { ServicesMenu } from "../../services/services-menu";
import { PAGE_SECTION, SectionHeading, WRAP } from "./section-heading";

/** One row of photo cards; the rest are on /services. */
const ROW = 4;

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

  const pictured = oneOfEach(
    services.filter((s) => s.imageUrl),
    categories,
    config.maxPerCategory,
  );
  const cards = pictured.length >= ROW ? pictured.slice(0, ROW) : [];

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
