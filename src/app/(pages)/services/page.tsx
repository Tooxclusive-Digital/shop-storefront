import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import type { Metadata } from "next";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { ServicesSections } from "@/features/Services/blocks/services-sections";
import { ServicesCatalog } from "@/features/Services/ui/services-catalog";
import { listServices } from "@/features/Services/actions/services";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.services?.seo,
  });
}

export default async function ServicesPage() {
  const [config, services] = await Promise.all([
    getStorefrontConfig(),
    listServices(),
  ]);

  return (
    <div>
      <ServicesSections sections={config.pages?.services?.sections} />
      <ServicesCatalog services={services} />
    </div>
  );
}
