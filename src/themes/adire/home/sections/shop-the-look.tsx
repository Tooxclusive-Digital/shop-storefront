import type { ShopTheLookSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getProductBySlugWithVariations } from "@/features/Products/actions/products";
import { Look } from "../../parts";

/**
 * The products behind a look, as they are now. One that has been deleted
 * or hidden drops out; with none left, so does the section.
 */
export async function ShopTheLook({
  config,
}: {
  config: ShopTheLookSectionV1;
}) {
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
  if (!items.length) return null;

  return (
    <Look
      title={config.title}
      subtitle={config.subtitle}
      image={config.image}
      items={items}
      bundle={bundle}
    />
  );
}
