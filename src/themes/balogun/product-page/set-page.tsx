"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { BundlePageClient } from "@/themes/modave/product/ProductDetails/variants/Bundle/bundle-page-client";
import { useBundle } from "@/features/Products/hooks/use-bundle";
import { normOption } from "@/features/Products/lib/variant-options";
import {
  useDisplayMoney,
  useDisplayPriceDifference,
} from "@/features/display-currency/hooks/use-display-money";
import { refreshCartAndHydrate } from "@/store/cart-refresh-thunk";
import { openCart } from "@/store/cartSlice";
import { useAppDispatch } from "@/store/hooks";
import { writtenParts } from "../../adire/product-page/folds";
import { productNotes } from "../../adire/product-page/notes";
import { Trail, useViewed } from "../../adire/product-page/product-page";
import { SaveButton } from "../../adire/product-page/save-button";
import { wholeAmounts } from "../../adire/product/product-price";
import { container, heading, saleText, solidButton } from "../lib/styles";
import { Option } from "../product/options";
import { Quantity } from "../product/quantity";
import { AskLine } from "./ask-line";
import { BuyBar, BuyNotes, BuyPanel } from "./buy-panel";
import { Details } from "./details";
import { Facts, factsOf } from "./facts";
import { Gallery } from "./gallery";
import { bleed, columns, page, top } from "./layout";
import { Reviews } from "./reviews";
import { SetItem } from "./set-item";
import { Suggestions } from "./suggestions";
import { Intro, introOf, LaptopName, PhoneName, Said } from "./title";

type Props = React.ComponentProps<typeof BundlePageClient>;

const SHARED_ID = "set-options";
const itemId = (unitId: string) =>
  `set-${unitId.replace(/[^a-zA-Z0-9-]/g, "-")}`;

function Page({
  bundle,
  product,
  reviews,
  relatedProducts,
  config,
  user,
  afterDetails,
  recommendations,
}: Props) {
  const dispatch = useAppDispatch();
  const money = useDisplayMoney();
  const gap = useDisplayPriceDifference();
  const set = useBundle(bundle, product);
  const [asked, setAsked] = useState(false);
  const extras = config.ui?.product?.page;
  const showReviews = config.meta?.reviews !== false;
  const { pricing, blocker } = set;
  const soldOut = set.maxBundles === 0;
  const photo = set.galleryImages[0] ?? null;

  useViewed(product, photo, bundle.priceRange.min);

  // The item last changed comes to the front, as a colour does elsewhere.
  const photos = [
    ...new Set(
      set.focusImage
        ? [set.focusImage, ...set.galleryImages]
        : set.galleryImages,
    ),
  ].map((src) => ({ src }));

  const buy = async () => {
    if (!set.ready) {
      setAsked(true);
      document
        .getElementById(blocker?.unitId ? itemId(blocker.unitId) : SHARED_ID)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const failed = await set.addToBag();
    if (failed) {
      toast.error(failed);
      return;
    }
    // One product opens the cart by itself; a set is only known to the server.
    await dispatch(refreshCartAndHydrate());
    dispatch(openCart());
  };

  const pieces = set.units.length;
  const saves = !!pricing && pricing.saving > 0;
  const deal = saves
    ? `${pieces} pieces, ${wholeAmounts(gap(pricing.separately, pricing.total))} less than on their own`
    : set.isFixedPrice
      ? `${pieces} pieces, one price for the set`
      : bundle.discountPercent > 0
        ? `${pieces} pieces, ${bundle.discountPercent}% less than on their own`
        : `${pieces} pieces`;

  const { facts, covered } = factsOf(product);
  const { intro, fits, description, shown } = introOf(product, !facts.length);
  const written = writtenParts({ product, description, shown }).filter(
    (p) => p.group === undefined || !covered.has(p.group),
  );
  const howMany = (
    <Quantity
      tall
      value={set.qty}
      max={set.qtyCap}
      onChange={set.setQuantity}
      name={bundle.name}
    />
  );
  const button = (className: string) => (
    <button
      type="button"
      disabled={set.isAdding || soldOut}
      onClick={buy}
      className={`${solidButton} px-3! text-[17px] font-bold ${className}`}
    >
      {soldOut ? "Sold out" : set.isAdding ? "Adding" : "Add to cart"}
    </button>
  );

  return (
    <div className={page}>
      <div className={`${container} hidden pt-[22px] lg:block`}>
        <Trail product={product} />
      </div>

      <div className={columns}>
        <div className="min-w-0 max-lg:contents">
          <div className={top}>
            <div className={bleed}>
              <Gallery
                photos={photos}
                name={bundle.name}
                corner={
                  <SaveButton
                    round
                    item={{
                      id: product.id,
                      slug: product.slug,
                      name: bundle.name,
                      regularPrice: String(
                        pricing?.separately ?? bundle.priceRange.min,
                      ),
                      salePrice: pricing ? String(pricing.total) : null,
                      onSale: saves,
                      image: photo,
                    }}
                  />
                }
              />
            </div>
            <div className="min-w-0 max-lg:order-4 lg:mt-6 xl:mt-0">
              <LaptopName name={bundle.name} />
              <Said
                product={product}
                reviews={showReviews}
                className="mt-3 hidden lg:flex"
              />
              <Intro intro={intro} fits={fits} />
              <Facts facts={facts} />
              <AskLine
                slug={product.slug}
                name={bundle.name}
                off={extras?.askShop === false}
              />
            </div>
          </div>

          <section
            aria-labelledby="in-the-set"
            className="mt-[18px] rounded-[calc(var(--radius)*1.4)] border border-border p-[18px] max-lg:order-3 lg:mt-7 lg:rounded-[calc(var(--radius)*1.6)] lg:p-6"
          >
            <h2
              id="in-the-set"
              className={`${heading} mb-4 text-[20px] lg:text-[24px]`}
            >
              In the set
            </h2>
            <ul>
              {set.units.map((unit) => (
                <SetItem
                  key={unit.unitId}
                  id={itemId(unit.unitId)}
                  component={unit.card}
                  unitLabel={unit.label}
                  sharedKeys={set.sharedKeys}
                  sharedPicks={set.sharedPicks}
                  onChange={set.onChangeById[unit.unitId]}
                  asked={asked}
                />
              ))}
            </ul>
          </section>
        </div>

        <BuyPanel className="max-lg:order-2">
          <div className="flex items-baseline justify-between gap-4">
            <p className="font-heading text-[30px] leading-[1.05] font-bold font-stretch-[88%] tracking-[-0.02em] lg:text-[42px]">
              {pricing ? (
                saves ? (
                  <>
                    <span className={saleText}>
                      {wholeAmounts(money(pricing.total))}
                    </span>{" "}
                    <s className="font-sans text-[17px] font-normal tracking-normal text-muted-foreground font-stretch-normal">
                      <span className="sr-only">instead of </span>
                      {wholeAmounts(money(pricing.separately))}
                    </s>
                  </>
                ) : (
                  wholeAmounts(money(pricing.total))
                )
              ) : (
                `From ${wholeAmounts(money(bundle.priceRange.min))}`
              )}
            </p>
            {soldOut ? (
              <p className="shrink-0 font-bold text-muted-foreground">
                Sold out
              </p>
            ) : null}
          </div>
          <PhoneName name={bundle.name} />
          <p className="mt-1.5 lg:mt-2.5 lg:text-[16px]">{deal}</p>
          <Said
            product={product}
            reviews={showReviews}
            className="mt-1.5 flex lg:hidden"
          />

          {set.sharedChoices.length ? (
            <div
              id={SHARED_ID}
              className="mt-4 flex scroll-mt-28 flex-col gap-3.5 lg:mt-6 lg:gap-5"
            >
              {set.sharedChoices.map((o) => (
                <Option
                  key={o.key}
                  named
                  option={{
                    name: o.name,
                    options: o.values,
                    optionSwatches: o.swatches,
                  }}
                  buying={{
                    picks: {
                      [o.name]:
                        o.values.find(
                          (v) =>
                            normOption(v) ===
                            normOption(set.sharedPicks[o.key]),
                        ) ?? null,
                    },
                    pick: (_, v) => set.pickShared(o.key, v),
                    asked,
                    soldOut: (_, v) => o.stateOf(v) !== "in",
                    photoOf: () => null,
                  }}
                  aside={
                    <span className="text-[15px] text-muted-foreground">
                      For the whole set
                    </span>
                  }
                />
              ))}
            </div>
          ) : null}

          <p
            aria-live="polite"
            className={`mt-3 empty:hidden ${asked && !set.ready ? "font-semibold text-destructive" : ""}`}
          >
            {!set.ready && blocker?.message
              ? blocker.message
              : set.maxBundles != null &&
                  set.maxBundles > 0 &&
                  set.maxBundles <= 5
                ? `Only ${set.maxBundles} left`
                : null}
          </p>

          <div
            className={`mt-5 hidden gap-2.5 lg:grid ${
              soldOut
                ? ""
                : "grid-cols-[112px_minmax(0,1fr)] xl:grid-cols-[136px_minmax(0,1fr)]"
            }`}
          >
            {soldOut ? null : howMany}
            {button("min-h-14")}
          </div>
          <BuyNotes notes={productNotes(config)} />
        </BuyPanel>
      </div>

      {afterDetails ? (
        <div className={`${container} pt-9 lg:pt-14`}>{afterDetails}</div>
      ) : null}
      <div
        className={`${container} mt-[18px] grid items-start gap-[18px] lg:mt-14 ${
          written.length && showReviews ? "lg:grid-cols-2" : ""
        }`}
      >
        <Details parts={written} />
        {showReviews ? (
          <Reviews product={product} reviews={reviews} user={user} />
        ) : null}
      </div>
      {recommendations ?? (
        <Suggestions
          product={product}
          products={relatedProducts}
          extras={extras}
          skip={bundle.components.map((c) => c.slug)}
        />
      )}

      <BuyBar>
        {soldOut ? null : (
          <div className="w-32 shrink-0 [&>div]:w-full">{howMany}</div>
        )}
        {button("min-h-13 flex-1")}
      </BuyBar>
    </div>
  );
}

/** Balogun's page for a set of products sold together. */
export function SetPage(props: Props) {
  return <Page key={props.bundle.id} {...props} />;
}
