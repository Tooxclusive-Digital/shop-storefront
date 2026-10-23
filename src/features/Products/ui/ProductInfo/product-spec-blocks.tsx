import type {
  ProductSpecGroup,
  ProductSpecItem,
} from "@/features/Products/types/products";
import { DimensionsDiagram, type DimensionsImage } from "./dimensions-diagram";

/**
 * Specification blocks, rendered from a product's spec rows.
 *
 * The group name decides the layout, so nothing here needs a template
 * field or a category lookup — a merchant adding specs is the whole
 * action, and a product without them renders nothing at all.
 *
 * Deliberately separate from ProductInfoSections: those are prose in an
 * accordion, resolved through a `getValue` that returns a string. Specs
 * are structured, so forcing them through that contract would have meant
 * serialising a table to HTML just to parse it back.
 */

const GROUP_TITLES: Record<string, string> = {
  dimensions: "Dimensions",
  layers: "Construction",
  materials: "Materials",
  performance: "Performance",
  care: "Care",
};

export function groupTitle(group: string | null): string {
  if (!group) return "Specifications";
  return (
    GROUP_TITLES[group] ??
    // An "Other" group the merchant named themselves: underscores back
    // to spaces, first letter up, rather than showing "sound_quality".
    group
      .split("_")
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ")
  );
}

function formatValue(item: ProductSpecItem): string {
  return item.unit ? `${item.value} ${item.unit}` : item.value;
}

/** Label/value rows. The fallback for any group without its own layout. */
function SpecTable({ items }: { items: ProductSpecItem[] }) {
  return (
    <dl className="divide-y divide-border">
      {items.map((item) => (
        <div
          key={item.key}
          className="flex items-baseline justify-between gap-6 py-2.5"
        >
          <dt className="text-sm text-muted-foreground md:text-base">
            {item.label}
          </dt>
          <dd className="text-sm font-medium text-foreground text-right md:text-base">
            {formatValue(item)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Construction layers, numbered.
 *
 * Order is the meaning here — a mattress's layers run top to bottom —
 * so position is shown rather than left implicit.
 */
function SpecLayers({ items }: { items: ProductSpecItem[] }) {
  return (
    <ol className="space-y-3">
      {items.map((item, index) => (
        <li key={item.key} className="flex gap-3">
          <span
            aria-hidden
            className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border text-sm font-medium text-muted-foreground"
          >
            {index + 1}
          </span>
          <span className="space-y-0.5">
            <span className="block text-sm font-medium text-foreground md:text-base">
              {item.label}
            </span>
            <span className="block text-sm text-muted-foreground md:text-base">
              {formatValue(item)}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/**
 * The Dimensions group: the product's diagram with the size table.
 *
 * Side by side only when the block itself is wide enough, measured with
 * a container query rather than the viewport: in a product page's buy
 * column the two would each be too narrow to read, while a full-width
 * section has room for both.
 */
function SpecDimensions({
  items,
  image,
}: {
  items: ProductSpecItem[];
  image?: DimensionsImage | null;
}) {
  if (!image?.src) return <SpecTable items={items} />;

  return (
    <div className="@container">
      <div className="grid gap-5 @2xl:grid-cols-2 @2xl:items-center @2xl:gap-10">
        <DimensionsDiagram image={image} />
        {items.length ? <SpecTable items={items} /> : null}
      </div>
    </div>
  );
}

export function ProductSpecBlocks({
  specs,
  dimensionsImage,
  className = "",
  showHeadings = true,
}: {
  /**
   * The groups to render. A caller showing a product's whole spec list
   * passes it through specGroupsWithDiagram, so a diagram with no
   * dimension rows still gets its group; this component never adds one
   * itself, since a caller rendering one group at a time (an accordion
   * row) would otherwise get the diagram under every row.
   */
  specs?: ProductSpecGroup[];
  /** The product's dimensions diagram, shown in its Dimensions group. */
  dimensionsImage?: DimensionsImage | null;
  className?: string;
  /**
   * Off when the caller already labels the group — inside an accordion
   * the trigger carries the name, so a heading repeats it.
   */
  showHeadings?: boolean;
}) {
  // A Dimensions group with no rows is kept when it has the diagram.
  const groups = (specs ?? []).filter(
    (g) =>
      g.items?.length || (g.group === "dimensions" && !!dimensionsImage?.src),
  );
  if (!groups.length) return null;

  return (
    <section className={`${showHeadings ? "space-y-8" : ""} ${className}`}>
      {groups.map((group) => (
        <div key={group.group ?? "ungrouped"} className="space-y-3">
          {showHeadings && (
            <h3 className="text-base font-semibold text-foreground">
              {groupTitle(group.group)}
            </h3>
          )}

          {group.group === "layers" ? (
            <SpecLayers items={group.items} />
          ) : group.group === "dimensions" ? (
            <SpecDimensions items={group.items} image={dimensionsImage} />
          ) : (
            <SpecTable items={group.items} />
          )}
        </div>
      ))}
    </section>
  );
}
