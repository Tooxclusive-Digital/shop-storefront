import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import type { Metadata } from "next";
import { isEditMode } from "@/features/edit-mode/edit-mode";
import { nameSections } from "@/features/edit-mode/part";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { ContactSections } from "@/features/Contact/blocks/contact-sections";
import type { VisitSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getServiceBySlug } from "@/features/Services/actions/services";
import { CallaContactPage } from "@/themes/calla/contact/contact-page";
import { ClairContactPage } from "@/themes/clair/pages/contact-page";
import { isBookingTheme } from "@/themes/booking-themes";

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

  // Suku: where to find the studio, its hours and a map (its "Visit"),
  // then a message form; from "Enquire now", about that service.
  if (isBookingTheme(config.meta?.themeKey)) {
    const { service: slug } = await searchParams;
    const service = slug ? await getServiceBySlug(slug) : null;
    const visit = config.pages?.home?.sections?.find(
      (s): s is VisitSectionV1 => s.type === "visit",
    );
    return config.meta?.themeKey === "clair" ? (
      <ClairContactPage visit={visit} enquiryFor={service?.name} />
    ) : (
      <CallaContactPage visit={visit} enquiryFor={service?.name} />
    );
  }

  return (
    <div>
      <ContactSections
        sections={nameSections(
          "contact",
          config.pages?.contact?.sections,
          await isEditMode(config),
        )}
      />
    </div>
  );
}
