import type { ShopTheLookSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { lookOf } from "../../../adire/home/section-data";
import { Look } from "../../parts";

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
