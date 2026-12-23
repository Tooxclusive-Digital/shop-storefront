import type {
  FeaturedServicesSectionV1,
  ShopTheLookSectionV1,
} from "@/config/types/pages/Home/home-sections.types";
import { getProductBySlugWithVariations } from "@/features/Products/actions/products";
import { listServices } from "@/features/Services/actions/services";

/**
 * The products behind a look, as they are now. One that has been deleted
 * or hidden drops out; with none left, or no photo, there is no look.
 */
export async function lookOf(config: ShopTheLookSectionV1) {
  const wanted = (config.items ?? []).filter((i) => i.productSlug);
  if (!config.image?.src || !wanted.length) return null;

  const [products, bundle] = await Promise.all([
    Promise.all(
      wanted.map((i) => getProductBySlugWithVariations(i.productSlug)),
    ),
    config.bundleSlug
      ? getProductBySlugWithVariations(config.bundleSlug)
      : Promise.resolve(null),
  ]);
  const items = wanted.flatMap((item, i) => {
    const product = products[i];
    return product ? [{ ...item, product }] : [];
  });
  return items.length ? { items, bundle } : null;
}

/** The services a shop has picked, those it still offers. */
export async function pickedServices(config: FeaturedServicesSectionV1) {
  if (!config.services?.length) return [];
  const byId = new Map((await listServices()).map((s) => [s.id, s]));
  return config.services.flatMap((p) => {
    const service = byId.get(p.serviceId);
    return service?.isActive ? [service] : [];
  });
}

/** The words of a description, without its formatting. */
export const plainWords = (html?: string | null) =>
  (html ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
