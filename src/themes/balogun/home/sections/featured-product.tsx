import Image from "next/image";
import Link from "next/link";
import type { FeaturedProductSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getProductBySlugWithVariations } from "@/features/Products/actions/products";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { plainWords } from "../../../adire/home/section-data";
import {
  bandCorners,
  container,
  heading,
  photoCorners,
  textLink,
} from "../../lib/styles";
import { Price, ProductBuy } from "../../parts";
import { SectionHead } from "../section-head";

/** One product, large, ready to buy without leaving the page. */
export async function FeaturedProduct({
  config,
}: {
  config: FeaturedProductSectionV1;
}) {
  if (!config.slug) return null;
  const product = await getProductBySlugWithVariations(config.slug);
  if (!product) return null;

  const about =
    plainWords(product.short_description) || plainWords(product.description);
  const photos = (product.images ?? []).slice(0, 2);
  const two = photos.length > 1;
  const photoLast = config.layout?.imagePosition === "right";

  return (
    <section className={container}>
      <SectionHead title={config.title} subtitle={config.subtitle} />
      <div
        className={`grid gap-5 lg:items-stretch lg:gap-[18px] ${
          photoLast
            ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]"
            : "lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]"
        }`}
      >
        <Link
          href={`/products/${product.slug}`}
          tabIndex={-1}
          aria-hidden
          className={`grid gap-2 lg:gap-3 ${two ? "grid-cols-2" : ""} ${photoLast ? "lg:order-2" : ""}`}
        >
          {(photos.length ? photos : [{ src: PRODUCT_IMAGE_PLACEHOLDER }]).map(
            (p, i) => (
              <span
                key={`${p.src}-${i}`}
                className={`relative block overflow-hidden bg-secondary ${photoCorners} ${two ? "aspect-5/6" : "aspect-square lg:aspect-auto lg:min-h-[480px]"} lg:h-full`}
              >
                <Image
                  src={p.src}
                  alt=""
                  fill
                  sizes={
                    two
                      ? "(min-width: 1024px) 31vw, 50vw"
                      : "(min-width: 1024px) 62vw, 100vw"
                  }
                  className="object-cover"
                />
              </span>
            ),
          )}
        </Link>
        <div
          className={`bg-secondary p-[18px] text-secondary-foreground lg:p-[26px] ${bandCorners}`}
        >
          <Price
            size="large"
            regularPrice={product.regular_price}
            salePrice={product.sale_price}
            onSale={product.on_sale}
            priceHtml={product.price_html}
          />
          <h3 className={`${heading} mt-1.5 text-[24px] leading-[1.12]`}>
            {product.name}
          </h3>
          {about ? (
            <p className="mt-2 line-clamp-4 max-w-[52ch] text-[16px]">
              {about}
            </p>
          ) : null}
          <ProductBuy product={product} />
          <p className="mt-3">
            <Link href={`/products/${product.slug}`} className={textLink}>
              See all the details
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
