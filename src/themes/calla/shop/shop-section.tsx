import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/features/Products/types/products";
import { AddToBasket } from "@/themes/booking/add-to-basket";
import {
  shopProducts,
  type ShopSectionConfig,
} from "@/themes/booking/shop-products";
import { ProductPrice } from "@/themes/adire/product/product-price";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { SectionHeading } from "../home/blocks/section-heading";
import { BUTTON_OUTLINE, GRID_4, PAGE_SECTION, WRAP } from "../ui";
import { productNote } from "@/themes/booking/product-note";
import { SampleTag } from "@/features/preview/sample-tag";

function ProductCard({ product }: { product: Product }) {
  const note = productNote(product);
  return (
    <div className="flex flex-col">
      <Link href={`/products/${product.slug}`} tabIndex={-1} aria-hidden="true">
        <span className="relative block aspect-square overflow-hidden bg-muted">
          <Image
            src={product.images?.[0]?.src || PRODUCT_IMAGE_PLACEHOLDER}
            alt=""
            fill
            sizes="(min-width: 768px) 25vw, 50vw"
            className="object-cover"
          />
          <SampleTag of={product} />
        </span>
      </Link>
      <div className="mt-3.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[17px] font-semibold">
        <Link
          href={`/products/${product.slug}`}
          className="underline-offset-4 hover:underline"
        >
          {product.name}
        </Link>
        <p>
          <ProductPrice
            regularPrice={product.regular_price}
            salePrice={product.sale_price}
            onSale={product.on_sale}
            priceHtml={product.price_html}
          />
        </p>
      </div>
      <p className="mt-1 mb-3.5 text-[15px] text-muted-foreground">{note}</p>
      <AddToBasket
        product={product}
        className={`${BUTTON_OUTLINE} mt-auto w-full px-2`}
      />
    </div>
  );
}

/**
 * The shop beside the services: products to take home. Hidden while the
 * shop sells none. On the homepage it is the merchant's own product
 * section; under a service it is the newest four.
 */
export async function ShopSection({ config }: { config: ShopSectionConfig }) {
  if (config.enabled === false) return null;
  const products = await shopProducts(config, 4);
  if (!products.length) return null;

  return (
    <section id="shop" className={PAGE_SECTION}>
      <div className={WRAP}>
        <SectionHeading
          title={config.title || "From the shop"}
          subtitle={config.subtitle}
          linkLabel="See everything"
          linkHref="/shop"
        />
        <div className={GRID_4}>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
