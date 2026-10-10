import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import type { Metadata } from "next";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { ServicesSections } from "@/features/Services/blocks/services-sections";
import { ServicesCatalog } from "@/features/Services/ui/services-catalog";
import { CallaServicesPage } from "@/themes/calla/services/services-page";
import {
  listServices,
  listServiceCategories,
} from "@/features/Services/actions/services";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.services?.seo,
  });
}

export default async function ServicesPage() {
  const [config, services, categories] = await Promise.all([
    getStorefrontConfig(),
    listServices(),
    listServiceCategories(),
  ]);

  const sections = config.pages?.services?.sections;

  if (config.meta?.themeKey === "calla") {
    const hasHero = !!sections?.some(
      (s) => s.type === "Hero" && s.enabled !== false,
    );
    return (
      <div>
        <ServicesSections sections={sections} />
        <CallaServicesPage
          services={services}
          categories={categories}
          hasHero={hasHero}
        />
      </div>
    );
  }

  return (
    <div>
      <ServicesSections sections={sections} />
      <ServicesCatalog services={services} categories={categories} />
    </div>
  );
}
