import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import type { Product } from "@/features/Products/types/products";
import { AddToBasket } from "@/themes/booking/add-to-basket";
import {
  shopProducts,
  type ShopSectionConfig,
} from "@/themes/booking/shop-products";
import { ProductPrice } from "@/themes/adire/product/product-price";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { SectionHeading, WRAP } from "../ui/section";
import { productNote } from "@/themes/booking/product-note";
import { SampleTag } from "@/features/preview/sample-tag";

function ProductCard({ product, big }: { product: Product; big?: boolean }) {
  const note = productNote(product);
  return (
    <div
      className={`flex min-w-0 flex-col ${big ? "col-span-2 md:row-span-2" : ""}`}
    >
      <div
        className={`relative overflow-hidden rounded-[14px] bg-background ${
          big
            ? "aspect-4/3 md:aspect-auto md:min-h-80 md:flex-1"
            : "aspect-square"
        }`}
      >
        <Link
          href={`/products/${product.slug}`}
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0"
        >
          <Image
            src={product.images?.[0]?.src || PRODUCT_IMAGE_PLACEHOLDER}
            alt=""
            fill
            sizes={
              big
                ? "(min-width: 768px) 50vw, 100vw"
                : "(min-width: 768px) 25vw, 50vw"
            }
            className="object-cover"
          />
        </Link>
        <SampleTag of={product} />
        <AddToBasket
          product={product}
          icon={<Plus className="size-5" aria-hidden="true" />}
          className="absolute right-3 bottom-3 inline-flex size-11.5 cursor-pointer items-center justify-center rounded-[10px] bg-background text-foreground hover:bg-foreground hover:text-background disabled:opacity-50"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <Link
          href={`/products/${product.slug}`}
          className="text-[17px] leading-snug font-semibold underline-offset-4 hover:underline"
        >
          {product.name}
        </Link>
        <p className="text-[17px] font-semibold">
          <ProductPrice
            regularPrice={product.regular_price}
            salePrice={product.sale_price}
            onSale={product.on_sale}
            priceHtml={product.price_html}
          />
        </p>
      </div>
      {note ? (
        <p className="mt-1 text-[15px] text-muted-foreground">{note}</p>
      ) : null}
    </div>
  );
}

/**
 * The shop beside the services, on the soft colour. With five products or
 * more the first stands large with four around it; fewer sit in a row.
 * Hidden while the shop sells none.
 */
export async function ShopSection({ config }: { config: ShopSectionConfig }) {
  if (config.enabled === false) return null;
  const products = await shopProducts(config, 5);
  if (!products.length) return null;

  return (
    <section id="shop" className="bg-secondary py-15 text-foreground md:py-24">
      <div className={WRAP}>
        <SectionHeading
          title={config.title || "Add it to your visit"}
          subtitle={config.subtitle}
          linkLabel="Shop all products"
          linkHref="/shop"
        />
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-4 md:gap-x-6">
          {products.map((p, i) => (
            <ProductCard
              key={p.id}
              product={p}
              big={i === 0 && products.length % 4 === 1 && products.length > 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
