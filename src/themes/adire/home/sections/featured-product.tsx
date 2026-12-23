import Image from "next/image";
import Link from "next/link";
import type { FeaturedProductSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getProductBySlugWithVariations } from "@/features/Products/actions/products";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { container, sectionTitle, textLink } from "../../lib/styles";
import { ProductBuy, ProductPrice } from "../../parts";
import { SectionHead } from "../section-head";

/** The words of a description, without its formatting. */
const plain = (html?: string | null) =>
  (html ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** One product, large, ready to buy without leaving the page. */
export async function FeaturedProduct({
  config,
}: {
  config: FeaturedProductSectionV1;
}) {
  if (!config.slug) return null;
  const product = await getProductBySlugWithVariations(config.slug);
  if (!product) return null;

  const about = plain(product.short_description) || plain(product.description);
  const photos = (product.images ?? []).slice(0, 2);
  const photoLast = config.layout?.imagePosition === "right";

  return (
    <section className={container}>
      <SectionHead title={config.title} subtitle={config.subtitle} />
      <div
        className={`grid items-center gap-6 lg:gap-14 ${
          photoLast ? "lg:grid-cols-[1fr_1.6fr]" : "lg:grid-cols-[1.6fr_1fr]"
        }`}
      >
        <Link
          href={`/products/${product.slug}`}
          tabIndex={-1}
          aria-hidden
          className={`grid gap-1 ${photos.length > 1 ? "grid-cols-2" : ""} ${photoLast ? "lg:order-2" : ""}`}
        >
          {(photos.length ? photos : [{ src: PRODUCT_IMAGE_PLACEHOLDER }]).map(
            (p, i) => (
              <span
                key={`${p.src}-${i}`}
                className={`relative block overflow-hidden bg-secondary ${photos.length > 1 ? "aspect-4/5" : "aspect-square lg:aspect-[5/4]"}`}
              >
                <Image
                  src={p.src}
                  alt=""
                  fill
                  sizes={
                    photos.length > 1
                      ? "(min-width: 1024px) 31vw, 50vw"
                      : "(min-width: 1024px) 62vw, 100vw"
                  }
                  className="object-cover"
                />
              </span>
            ),
          )}
        </Link>
        <div>
          <h3 className={sectionTitle}>{product.name}</h3>
          <p className="mt-2 text-[19px] lg:text-[20px]">
            <ProductPrice
              regularPrice={product.regular_price}
              salePrice={product.sale_price}
              onSale={product.on_sale}
              priceHtml={product.price_html}
            />
          </p>
          {about ? (
            <p className="mt-4 line-clamp-5 max-w-[52ch] text-[17px]">
              {about}
            </p>
          ) : null}
          <ProductBuy product={product} />
          <p className="mt-4 text-[17px]">
            <Link href={`/products/${product.slug}`} className={textLink}>
              See all the details
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
