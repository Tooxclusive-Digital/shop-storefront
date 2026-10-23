import type { ProductSpecGroup } from "@/features/Products/types/products";

export type DimensionsImage = { src: string; alt: string };

/**
 * The spec groups to render, with a Dimensions group added when the
 * product has a diagram but no dimension rows yet, so the diagram still
 * has somewhere to appear. Placed first, where a size block usually sits.
 */
export function specGroupsWithDiagram(
  specs: ProductSpecGroup[] | undefined,
  image: DimensionsImage | null | undefined,
): ProductSpecGroup[] {
  const groups = (specs ?? []).filter((g) => g.items?.length);
  if (!image?.src || groups.some((g) => g.group === "dimensions")) {
    return groups;
  }
  return [{ group: "dimensions", items: [] }, ...groups];
}

/**
 * A drawing of the product's measurements.
 *
 * A plain <img>: the diagram's size is not stored, and a drawing should
 * show whole at its own proportions rather than be cropped to a tile.
 * Height is capped so a tall drawing cannot push its table off screen.
 */
export function DimensionsDiagram({
  image,
  className = "",
}: {
  image?: DimensionsImage | null;
  className?: string;
}) {
  if (!image?.src) return null;

  return (
    <figure className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.src}
        alt={image.alt}
        loading="lazy"
        decoding="async"
        className="mx-auto h-auto max-h-80 w-auto max-w-full object-contain"
      />
    </figure>
  );
}
