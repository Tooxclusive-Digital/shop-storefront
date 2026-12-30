import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { Metadata } from "next";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { getTheme } from "@/themes/registry";
import { isEditMode } from "@/features/edit-mode/edit-mode";
import { nameSections, Part } from "@/features/edit-mode/part";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  // ✅ System page metadata
  if (config.ui?.systemPage?.kind === "store-not-found") {
    return await buildMetadata({
      globalSeo: {
        title: config.ui.systemPage.title ?? "Store not found",
        description:
          config.ui.systemPage.description ??
          "We couldn’t find a storefront for this domain.",
      },
    });
  }

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.home?.seo,
  });
}

export default async function Home() {
  const config = await getStorefrontConfig();
  const { Hero, HomeSections, HomeContactSection } = getTheme(config);
  const editing = await isEditMode(config);

  // The /contact page's contact section is the single source for contact
  // details (address/phone/email/social) — it is what the customiser
  // writes to, so anything else goes stale the moment a merchant edits.
  //
  // Only `info` is taken from it, not the whole section: that section's
  // layout.variant is "full" (a details column beside a form), while the
  // homepage block is "mapCards" (a map beside a card grid, no form).
  // Passing its layout through would render nothing, since the homepage
  // component only handles mapCards.
  const contactDetails = config.pages?.contact?.sections?.find(
    (s) => s.type === "contact",
  );
  const homeContact = config.pages?.home?.contact;

  // Merged field by field rather than replacing info wholesale. The two
  // blocks carry different subsets — andrea's homepage has a whatsapp
  // number the contact section does not — so swapping the whole object
  // silently dropped whichever fields only one side had. The contact
  // page wins where both have a value, since that is what the customiser
  // edits.
  const homeInfo = homeContact?.info;
  const pageInfo = contactDetails?.info;
  const mergedInfo =
    homeInfo || pageInfo
      ? {
          ...(homeInfo ?? {}),
          ...Object.fromEntries(
            Object.entries(pageInfo ?? {}).filter(([, v]) =>
              Array.isArray(v) ? v.length > 0 : v != null && v !== "",
            ),
          ),
        }
      : undefined;

  const contactSection = homeContact
    ? { ...homeContact, info: mergedInfo }
    : undefined;

  return (
    <div>
      {/* Config-driven hero */}
      <Part name={editing && "hero"}>
        <Hero hero={config.pages?.home?.hero} />
      </Part>
      <HomeSections
        sections={nameSections("home", config.pages?.home?.sections, editing)}
      />
      <Part name={editing && "homeContact"}>
        <HomeContactSection section={contactSection} />
      </Part>
    </div>
  );
}
