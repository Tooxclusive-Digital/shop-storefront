import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import type { Metadata } from "next";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { ContactSections } from "@/features/Contact/blocks/contact-sections";
import type { VisitSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getServiceBySlug } from "@/features/Services/actions/services";
import { CallaContactPage } from "@/themes/calla/contact/contact-page";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.contact?.seo,
  });
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const config = await getStorefrontConfig();

  // Calla: where to find the studio, its hours and a map (its "Visit"),
  // then a message form; from "Enquire now", about that service.
  if (config.meta?.themeKey === "calla") {
    const { service: slug } = await searchParams;
    const service = slug ? await getServiceBySlug(slug) : null;
    const visit = config.pages?.home?.sections?.find(
      (s): s is VisitSectionV1 => s.type === "visit",
    );
    return <CallaContactPage visit={visit} enquiryFor={service?.name} />;
  }

  return (
    <div>
      <ContactSections sections={config.pages?.contact?.sections} />
    </div>
  );
}
