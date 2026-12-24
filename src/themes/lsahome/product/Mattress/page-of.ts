import type { StorefrontConfigV1 } from "@/config/types/types";
import type { MattressPageV1 } from "@/config/types/pages/Product/mattress-page.types";

/** Entries added in the customiser and not filled in yet are left out. */
const filled = (rows?: { label: string; value: string }[]) =>
  rows?.filter((r) => r.label?.trim() && r.value?.trim());

/** A mattress with settings of its own gets its own page; one without
 *  them, or with them switched off, the ordinary one. */
export const mattressPageOf = (
  config: StorefrontConfigV1,
  slug: string,
): MattressPageV1 | null => {
  const page = config.pages?.product?.bySlug?.[slug]?.mattress;
  if (!page || page.enabled === false || !page.hero?.src || !page.feel) {
    return null;
  }
  return {
    ...page,
    photos: page.photos?.filter((p) => p.src),
    facts: filled(page.facts),
    specs: filled(page.specs),
  };
};
