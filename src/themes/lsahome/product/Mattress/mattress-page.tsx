"use client";

import { useMemo } from "react";
import { Element } from "react-scroll";
import type {
  Product,
  ProductReview,
} from "@/features/Products/types/products";
import type { StorefrontConfigV1 } from "@/config/types/types";
import type { MattressPageV1 } from "@/config/types/pages/Product/mattress-page.types";
import { cn } from "@/lib/utils";
import { bedVars, textLink } from "../../home/bed/styles";
import { CompleteTheLook } from "../CompleteTheLook/complete-the-look";
import { sizeOptionOf } from "../facts/measure";
import { useFullProducts } from "../ProductCompare/use-compare";
import { BuyBar } from "../ProductDetails/buy-bar";
import { useBuyBox } from "../ProductDetails/product-details";
import { useProductVariant } from "../ProductDetails/use-product-variant";
import { MattressAbout } from "./about";
import { MattressHero } from "./hero";
import { MattressLayers } from "./layers";
import {
  USUAL_SIZE,
  mattressSizes,
  sameSize,
  type MattressSize,
} from "./mattress-sizes";
import { mattressPageOf } from "./page-of";
import { Answer, band, heading, smallHeading } from "./parts";
import { MattressPhotos } from "./photos";
import { MattressReviews } from "./reviews";
import { MattressSpecs } from "./specs";
import { MattressVersus } from "./versus";
import { wordsOf } from "./words";

/**
 * The page of a mattress: a bed to choose, what it feels like, what is in
 * it, who has bought one, and how it differs from the other. Price, stock
 * and size are one choice, wherever on the page it is made.
 */
export function MattressPage({
  product,
  page,
  reviews,
  config,
  user,
}: {
  product: Product;
  page: MattressPageV1;
  reviews: ProductReview[];
  config: StorefrontConfigV1;
  user?: { name: string; email: string } | null;
}) {
  const settings = config.pages?.product;
  const range = useMemo(
    () => settings?.mattresses ?? { sizes: [] },
    [settings],
  );
  const words = useMemo(
    () => wordsOf(settings?.bySlug?.[product.slug]?.sections ?? []),
    [settings, product.slug],
  );

  const questions = (words.faq?.items ?? []).filter(
    (q) => q.question?.trim() && q.answer?.trim(),
  );

  const sizeOption = useMemo(() => sizeOptionOf(product), [product]);
  const sizes = useMemo(() => mattressSizes(product, range), [product, range]);
  const usual = useMemo(() => {
    const at = sameSize(sizes, USUAL_SIZE);
    return sizeOption && at ? { [sizeOption.name]: at.value } : undefined;
  }, [sizes, sizeOption]);

  const variant = useProductVariant(product, usual);
  const buy = useBuyBox(product, variant);
  const size = sizeOption
    ? sameSize(sizes, variant.picks[sizeOption.name])
    : null;
  const setSize = (to: MattressSize) => {
    if (sizeOption) variant.pick(sizeOption.name, to.value);
  };

  // The other mattress with a page of its own, for the two side by side.
  const otherSlug = Object.keys(settings?.bySlug ?? {}).find(
    (slug) => slug !== product.slug && mattressPageOf(config, slug),
  );
  const otherPage = otherSlug ? mattressPageOf(config, otherSlug) : null;
  const [fetched] = useFullProducts(otherSlug ? [otherSlug] : []);
  const other = fetched?.data ?? null;
  const otherSizes = useMemo(
    () => (other ? mattressSizes(other, range) : []),
    [other, range],
  );
  // One the shop has taken down isn't compared with.
  const compared = !!otherPage && !!size && !(fetched?.isFetched && !other);

  const dark = page.look === "dark";
  const reviewsOn = config.meta?.reviews !== false;
  const rating = Number(product.average_rating ?? 0);
  const stores = config.pages?.stores?.locations ?? [];

  const layers =
    page.layers && words.layers ? (
      <MattressLayers
        layout={page.layers}
        layers={words.layers}
        zones={words.zones}
        dark={!dark}
      />
    ) : null;
  const said = reviewsOn ? (
    <Element name="reviews-section">
      <MattressReviews product={product} reviews={reviews} user={user} />
    </Element>
  ) : null;

  return (
    <div style={bedVars} className="text-[15px] leading-[1.6]">
      {/* The bar at the bottom of a phone belongs to this part alone. */}
      <div>
        <MattressHero
          product={product}
          page={page}
          variant={variant}
          buy={buy}
          sizes={sizes}
          size={size}
          onSize={setSize}
          rated={reviewsOn && rating > 0 && (product.rating_count ?? 0) > 0}
          links={[
            ...(stores.length
              ? [{ href: "#stores", label: "Try it in store" }]
              : []),
            ...(sizes.length ? [{ href: "#specs", label: "See every size" }] : []),
            ...(compared ? [{ href: "#compare", label: "Compare" }] : []),
          ]}
        />
        <MattressAbout product={product} page={page} reasons={words.reasons} />
        <BuyBar
          price={buy.price}
          summary={size?.name}
          cartButton={buy.cartButton}
        />
      </div>

      {/* Dark bands are kept apart: after a dark opening the reviews come
          first, and the layers are on white. */}
      {dark ? (
        <>
          {said}
          {layers}
        </>
      ) : (
        <>
          {layers}
          {said}
        </>
      )}

      <MattressPhotos
        product={product}
        photos={page.photos ?? []}
        mirrored={dark}
      />

      {compared && otherPage && otherSlug && size ? (
        <MattressVersus
          mine={{ slug: product.slug, page, product, sizes }}
          other={{
            slug: otherSlug,
            page: otherPage,
            product: other,
            sizes: otherSizes,
          }}
          range={range}
          size={size}
          onSize={setSize}
          priceOf={buy.priceOf}
          cartButton={buy.cartButton}
        />
      ) : null}

      <MattressSpecs
        product={product}
        page={page}
        words={words.specs}
        sizes={sizes}
        size={size}
        onSize={setSize}
        priceOf={buy.priceOf}
      />

      {questions.length ? (
        <section
          className={cn(
            band,
            "grid gap-[clamp(24px,6vw,96px)] md:grid-cols-[minmax(0,.72fr)_minmax(0,1.5fr)]",
            dark ? "bg-(--sand)" : "bg-background",
          )}
        >
          <h2 className={heading}>
            {words.faq?.heading || "Frequently asked questions"}
          </h2>
          <div className="border-b border-foreground/15">
            {questions.map((item) => (
              <Answer key={item.question} title={item.question}>
                {item.answer}
              </Answer>
            ))}
          </div>
        </section>
      ) : null}

      {/* What the shop has paired with it, if anything. */}
      <CompleteTheLook productId={product.id} />

      {stores.length ? (
        <section
          id="stores"
          className={cn(
            band,
            "flex flex-wrap items-start gap-x-20 gap-y-8",
            dark ? "bg-background" : "bg-(--sand)",
          )}
        >
          <h2 className={cn(heading, "flex-[1_1_340px]")}>
            {range.storesTitle ?? "Try it in store"}
          </h2>
          {stores.map((store) => (
            <div key={store.name} className="max-w-80 flex-[1_1_240px]">
              <h3 className={smallHeading}>{store.name}</h3>
              <p className="mt-2">
                {store.mapsHref ? (
                  <a
                    href={store.mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-offset-[3px] hover:underline"
                  >
                    {store.address}
                  </a>
                ) : (
                  store.address
                )}
              </p>
              {store.phone ? (
                <a
                  href={`tel:${store.phone.replace(/[^\d+]/g, "")}`}
                  className={textLink}
                >
                  {store.phone}
                </a>
              ) : null}
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}
