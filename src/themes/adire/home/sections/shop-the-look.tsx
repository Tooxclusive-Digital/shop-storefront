import type { ShopTheLookSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { Look } from "../../parts";
import { lookOf } from "../section-data";

/** A photo and the products in it, from the shop's settings. */
export async function ShopTheLook({
  config,
}: {
  config: ShopTheLookSectionV1;
}) {
  const look = await lookOf(config);
  if (!look) return null;
  return (
    <Look
      title={config.title}
      subtitle={config.subtitle}
      image={config.image}
      items={look.items}
      bundle={look.bundle}
    />
  );
}
