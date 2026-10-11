import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import type { Metadata } from "next";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { ServicesSections } from "@/features/Services/blocks/services-sections";
import { ServicesCatalog } from "@/features/Services/ui/services-catalog";
import { CallaServicesPage } from "@/themes/calla/services/services-page";
import { ClairServicesPage } from "@/themes/clair/pages/services-page";
import { isBookingTheme } from "@/themes/booking-themes";
import {
  listServices,
  listServiceCategories,
} from "@/features/Services/actions/services";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.services?.seo,
  });
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ with?: string }>;
}) {
  const [config, services, categories, { with: withId }] = await Promise.all([
    getStorefrontConfig(),
    listServices(),
    listServiceCategories(),
    searchParams,
  ]);

  const sections = config.pages?.services?.sections;

  if (isBookingTheme(config.meta?.themeKey)) {
    const hasHero = !!sections?.some(
      (s) => s.type === "Hero" && s.enabled !== false,
    );
    // "Book with Amara": just the services she does, with her chosen.
    const member = withId
      ? (await getBookingProfile())?.team.find(
          (m) => m.id === withId && m.serviceIds.length,
        )
      : undefined;
    const Page =
      config.meta?.themeKey === "clair" ? ClairServicesPage : CallaServicesPage;
    return (
      <div>
        <ServicesSections sections={sections} />
        <Page
          services={
            member
              ? services.filter((s) => member.serviceIds.includes(s.id))
              : services
          }
          categories={categories}
          hasHero={hasHero}
          member={member}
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
