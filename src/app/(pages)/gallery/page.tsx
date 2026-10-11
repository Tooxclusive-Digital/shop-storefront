import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import type { Metadata } from "next";
import { buildMetadata } from "@/shared/seo/build-metadata";
import type {
  LocalGallerySectionV1,
  WorkGallerySectionV1,
} from "@/config/types/pages/Home/home-sections.types";
import LocalGallery from "@/themes/andrea/home/blocks/local-gallery/local-gallery";
import { CallaWorkPage } from "@/themes/calla/work/work-page";
import { ClairWorkPage } from "@/themes/clair/pages/work-page";
import { isBookingTheme } from "@/themes/booking-themes";

function workSection(config: Awaited<ReturnType<typeof getStorefrontConfig>>) {
  return config.pages?.home?.sections?.find(
    (s): s is WorkGallerySectionV1 => s.type === "workGallery",
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();
  const title = isBookingTheme(config.meta?.themeKey)
    ? workSection(config)?.title || "Our work"
    : "Gallery";

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: { title },
  });
}

export default async function GalleryPage() {
  const config = await getStorefrontConfig();

  // Calla's "Our work": the photos from its homepage section.
  if (config.meta?.themeKey === "clair") {
    return <ClairWorkPage section={workSection(config)} />;
  }
  if (config.meta?.themeKey === "calla") {
    return <CallaWorkPage section={workSection(config)} />;
  }

  const section = config.pages?.home?.sections?.find(
    (s): s is LocalGallerySectionV1 => s.type === "localGallery",
  );

  if (!section) return null;

  // Full gallery page: paginate through all seed items (maxItems becomes
  // the page size), no "view full gallery" CTA since we're already on it.
  const fullSection: LocalGallerySectionV1 = {
    ...section,
    ctaHref: undefined,
  };

  return (
    <div>
      <LocalGallery config={fullSection} paginated />
    </div>
  );
}
