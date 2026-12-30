import { Suspense } from "react";
import { Part, partName } from "@/features/edit-mode/part";
import type { FeatureShowcaseSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getProductBySlugWithVariations } from "@/features/Products/actions/products";
import { cardProps } from "../../../adire/lib/card-props";
import { bandCorners, container } from "../../lib/styles";
import { ProductCard } from "../../parts";
import { Tile } from "../tile";

async function FeatureProduct({ slug }: { slug: string }) {
  const product = await getProductBySlugWithVariations(slug);
  if (!product) return null;
  return (
    <div className="lg:w-[270px]">
      <ProductCard
        {...cardProps(product)}
        sizes="(min-width: 1024px) 270px, 100vw"
      />
    </div>
  );
}

function FeatureTile({
  config: { image, content, layout },
  wide,
}: {
  config: FeatureShowcaseSectionV1;
  wide?: boolean;
}) {
  const { cta, paragraphs, bullets } = content;
  return (
    <Tile
      title={content.title}
      text={content.subtitle}
      link={cta?.label && cta.href ? cta : undefined}
      image={image}
      photoFirst={layout?.imagePosition === "left"}
      wide={wide}
    >
      {paragraphs?.map((p, i) => (
        <p key={i} className="mt-3 max-w-[56ch] text-[16px]">
          {p}
        </p>
      ))}
      {bullets?.length ? (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-[16px]">
          {bullets.map((b, i) => (
            <li key={i}>{typeof b === "string" ? b : b.text}</li>
          ))}
        </ul>
      ) : null}
    </Tile>
  );
}

/**
 * A photo with a few words on a pale tile. Two in a row share the width;
 * one with a product has it standing beside the tile.
 */
export function Features({
  features,
}: {
  features: FeatureShowcaseSectionV1[];
}) {
  const shown = features.filter((f) => f.image?.src);
  if (!shown.length) return null;

  const product = shown.length === 1 ? shown[0].productSlug : undefined;
  if (product)
    return (
      <section
        className={`${container} grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto]`}
      >
        <Part name={partName(shown[0])}>
          <FeatureTile config={shown[0]} wide />
        </Part>
        <Suspense
          fallback={
            <div className={`bg-secondary lg:w-[270px] ${bandCorners}`} />
          }
        >
          <FeatureProduct slug={product} />
        </Suspense>
      </section>
    );

  return (
    <section
      className={`${container} grid gap-3 lg:gap-[18px] ${shown.length > 1 ? "md:grid-cols-2" : ""}`}
    >
      {shown.map((f, i) => (
        <Part key={i} name={partName(f)}>
          <FeatureTile config={f} wide={shown.length === 1} />
        </Part>
      ))}
    </section>
  );
}
