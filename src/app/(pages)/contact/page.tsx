import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import type { Metadata } from "next";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { ContactSections } from "@/features/Contact/blocks/contact-sections";
import type { VisitSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import { addressLine } from "@/features/Services/lib/opening-hours";
import VisitSection from "@/themes/calla/home/blocks/visit-section";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.contact?.seo,
  });
}

export default async function ContactPage() {
  const config = await getStorefrontConfig();

  // Calla: where to find the studio, its hours and a map (its "Visit"),
  // with the homepage section's words. A business with no address or
  // hours yet falls back to the contact sections.
  if (config.meta?.themeKey === "calla") {
    const profile = await getBookingProfile();
    const hasVisit =
      !!addressLine(profile?.location ?? null) ||
      !!profile?.hours.some((h) => h.open);
    if (hasVisit) {
      const visit = config.pages?.home?.sections?.find(
        (s): s is VisitSectionV1 => s.type === "visit",
      );
      return (
        <VisitSection
          config={{ ...(visit ?? { type: "visit" }), enabled: true }}
          asPage
        />
      );
    }
  }

  return (
    <div>
      <ContactSections sections={config.pages?.contact?.sections} />
    </div>
  );
}
