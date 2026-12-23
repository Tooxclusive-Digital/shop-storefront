import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { FeatureShowcaseSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getProductBySlugWithVariations } from "@/features/Products/actions/products";
import { cardProps } from "../../lib/card-props";
import { container, sectionTitle, textLink } from "../../lib/styles";
import { ProductCard } from "../../parts";

const PHOTO = "h-[260px] md:h-[400px] lg:h-[560px]";

async function FeatureProduct({ slug }: { slug: string }) {
  const product = await getProductBySlugWithVariations(slug);
  if (!product) return null;
  return (
    <ProductCard
      {...cardProps(product)}
      photoClassName="aspect-4/5 lg:aspect-auto lg:h-[560px]"
      sizes="(min-width: 1024px) 33vw, 100vw"
    />
  );
}

/**
 * A wide photo with a few words. With a product, the product stands
 * beside it and the words go underneath; without, they take its place.
 */
export function Feature({ config }: { config: FeatureShowcaseSectionV1 }) {
  const { image, content, productSlug } = config;
  if (!image?.src) return null;
  const photoLast = config.layout?.imagePosition === "right";

  const link =
    content.cta?.label && content.cta.href ? (
      <Link
        href={content.cta.href}
        className={`${textLink} shrink-0 text-[16px] lg:text-[17px]`}
      >
        {content.cta.label}
      </Link>
    ) : null;

  const words = (
    <div>
      <div
        className={
          productSlug
            ? "gap-8 max-lg:space-y-1.5 lg:flex lg:items-baseline lg:justify-between"
            : ""
        }
      >
        <h2 className={`${sectionTitle} max-w-[18em]`}>{content.title}</h2>
        {productSlug ? link : null}
      </div>
      {content.subtitle ? (
        <p className="mt-2 max-w-[56ch] text-[17px] text-muted-foreground">
          {content.subtitle}
        </p>
      ) : null}
      {content.paragraphs?.map((p, i) => (
        <p key={i} className="mt-3 max-w-[56ch] text-[17px]">
          {p}
        </p>
      ))}
      {content.bullets?.length ? (
        <ul className="mt-4 list-disc space-y-1.5 pl-5 text-[17px]">
          {content.bullets.map((b, i) => (
            <li key={i}>{typeof b === "string" ? b : b.text}</li>
          ))}
        </ul>
      ) : null}
      {productSlug || !link ? null : <p className="mt-4">{link}</p>}
    </div>
  );

  const photo = (
    <div className={`relative overflow-hidden bg-secondary ${PHOTO}`}>
      <Image
        src={image.src}
        alt={image.alt ?? ""}
        fill
        sizes="(min-width: 1024px) 66vw, 100vw"
        className="object-cover object-[50%_30%]"
      />
    </div>
  );

  return (
    <section
      className={`${container} grid gap-6 ${
        photoLast ? "lg:grid-cols-[1fr_2fr]" : "lg:grid-cols-[2fr_1fr]"
      } ${productSlug ? "" : "lg:gap-12"}`}
    >
      <div className={photoLast ? "lg:order-2" : ""}>
        {photo}
        {productSlug ? <div className="mt-4 lg:mt-5">{words}</div> : null}
      </div>
      {productSlug ? (
        <Suspense
          fallback={<div className="aspect-4/5 bg-secondary lg:h-[560px]" />}
        >
          <FeatureProduct slug={productSlug} />
        </Suspense>
      ) : (
        <div className="self-center">{words}</div>
      )}
    </section>
  );
}
