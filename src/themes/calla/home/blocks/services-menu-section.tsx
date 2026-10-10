import type { ServicesMenuSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import {
  listServiceCategories,
  listServices,
} from "@/features/Services/actions/services";
import { ServicesMenu } from "../../services/services-menu";
import { SECTION, SectionHeading, WRAP } from "./section-heading";

/** The homepage's price menu: a few services per category. */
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
  if (!services.some((s) => s.isActive)) return null;

  return (
    <section id="menu" className={SECTION}>
      <div className={WRAP}>
        <SectionHeading
          title={config.title || "The menu"}
          linkLabel={config.linkLabel}
          linkHref={config.linkHref}
        />
        <ServicesMenu
          services={services}
          categories={categories}
          limit={config.maxPerCategory}
        />
      </div>
    </section>
  );
}
