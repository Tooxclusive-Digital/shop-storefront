import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import type { Metadata } from "next";
import { isEditMode } from "@/features/edit-mode/edit-mode";
import { nameSections } from "@/features/edit-mode/part";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { AboutSections } from "@/features/About/blocks/about-sections";
import { LsahomeAboutPage } from "@/themes/lsahome/about/about-page";
import type { StorefrontConfigV1 } from "@/config/types/types";
import type { LsahomeAboutPageConfigV1 } from "@/config/types/pages/About/lsahome-about.types";

type AboutConfig = NonNullable<
  NonNullable<StorefrontConfigV1["pages"]>["about"]
>;

function isLsahomeAbout(about: AboutConfig): about is LsahomeAboutPageConfigV1 {
  return "theme" in about && about.theme === "lsahome";
}

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.about?.seo,
  });
}

export default async function AboutPage() {
  const config = await getStorefrontConfig();
  const about = config.pages?.about;

  // lsahome's own About layout, chosen by the page's config rather than
  // the store's theme: an lsahome store without one still gets the
  // shared sections.
  if (about && isLsahomeAbout(about)) {
    return <LsahomeAboutPage about={about} />;
  }

  return (
    <div>
      <AboutSections
        sections={nameSections(
          "about",
          about?.sections,
          await isEditMode(config),
        )}
      />
    </div>
  );
}
