import Image from "next/image";
import Link from "next/link";
import type { GetTheLookSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getProductBySlugWithVariations } from "@/features/Products/actions/products";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import { listServices } from "@/features/Services/actions/services";
import { formatDuration } from "@/features/Services/lib/format-duration";
import { formatServicePrice } from "@/features/Services/ui/service-card";
import { SampleTag } from "@/features/preview/sample-tag";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { isProductInStock } from "@/shared/utils/product-stock";
import { ProductPrice } from "@/themes/adire/product/product-price";
import { productNote } from "@/themes/booking/product-note";
import { H2 } from "../../ui";
import { LookActions } from "./look-actions";

/**
 * One service and the products that keep it looking good, booked and bought
 * from one button. Hidden without a service that can be booked, a product
 * and a photo.
 */
export default async function GetTheLookSection({
  config,
}: {
  config: GetTheLookSectionV1;
}) {
  const wanted = (config.items ?? []).filter((i) => i.productSlug);
  if (config.enabled === false || !config.serviceSlug || !wanted.length)
    return null;

  const [services, profile, found] = await Promise.all([
    listServices(),
    getBookingProfile(),
    Promise.all(
      wanted.map((i) => getProductBySlugWithVariations(i.productSlug)),
    ),
  ]);
  const service = services.find(
    (s) => s.slug === config.serviceSlug && s.isActive && s.isBookableOnline,
  );
  const items = wanted.flatMap((item, i) => {
    const product = found[i];
    return product ? [{ ...item, product }] : [];
  });
  const photo = config.image?.src || service?.imageUrl;
  if (!service || !items.length || !photo) return null;

  // Named only when there is no one else to choose.
  const who = (profile?.team ?? []).filter((m) =>
    m.serviceIds.includes(service.id),
  );
  const details = [
    `${formatDuration(service.durationMinutes)}${
      who.length === 1 ? ` with ${who[0].name.split(" ")[0]}` : ""
    }`,
    service.depositPercent ? `${service.depositPercent}% deposit` : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <section
      id="look"
      className="grid bg-muted md:grid-cols-2"
      aria-label={config.title || "Get the look"}
    >
      <div className="relative min-h-105 overflow-hidden">
        <Image
          src={photo}
          alt={config.image?.src ? (config.image.alt ?? "") : service.name}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-[50%_25%]"
        />
        <SampleTag of={config} />
      </div>
      <div className="max-w-[760px] px-5 py-14 md:px-14 md:py-18">
        <h2 className={H2}>{config.title || "Get the look"}</h2>
        {config.subtitle ? (
          <p className="mt-4.5 max-w-[440px] text-[18px] text-pretty">
            {config.subtitle}
          </p>
        ) : null}

        <div className="mt-8 mb-3.5 flex items-center gap-4.5 bg-background px-5 py-4.5">
          <div className="min-w-0 flex-1">
            <Link
              href={`/services/${service.slug}`}
              className="font-heading text-[24px] leading-tight underline-offset-4 hover:underline"
            >
              {service.name}
            </Link>
            <p className="text-[15px] text-muted-foreground">{details}</p>
          </div>
          <p className="text-[18px] font-semibold">
            {formatServicePrice(service)}
          </p>
        </div>

        <ul>
          {items.map(({ product, note }) => {
            const why = note?.trim() || productNote(product);
            return (
              <li
                key={product.id}
                className="flex items-center gap-4.5 border-t border-foreground/15 py-3.5"
              >
                <span className="relative size-19 flex-none overflow-hidden bg-background">
                  <Image
                    src={product.images?.[0]?.src || PRODUCT_IMAGE_PLACEHOLDER}
                    alt=""
                    fill
                    sizes="76px"
                    className="object-cover"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${product.slug}`}
                    className="text-[18px] font-semibold underline-offset-4 hover:underline"
                  >
                    {product.name}
                  </Link>
                  {why ? (
                    <p className="text-[15px] text-muted-foreground">{why}</p>
                  ) : null}
                </div>
                <p className="text-right text-[17px] font-semibold">
                  {isProductInStock(product) ? (
                    <ProductPrice
                      regularPrice={product.regular_price}
                      salePrice={product.sale_price}
                      onSale={product.on_sale}
                      priceHtml={product.price_html}
                    />
                  ) : (
                    "Sold out"
                  )}
                </p>
              </li>
            );
          })}
        </ul>

        <LookActions service={service} products={items.map((i) => i.product)} />
      </div>
    </section>
  );
}
