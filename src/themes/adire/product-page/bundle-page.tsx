"use client";

import { useState } from "react";
import { toast } from "sonner";
import { refreshCartAndHydrate } from "@/store/cart-refresh-thunk";
import { openCart } from "@/store/cartSlice";
import { useAppDispatch } from "@/store/hooks";
import type { BundlePageClient } from "@/themes/modave/product/ProductDetails/variants/Bundle/bundle-page-client";
import { useBundle } from "@/features/Products/hooks/use-bundle";
import { normOption } from "@/features/Products/lib/variant-options";
import {
  useDisplayMoney,
  useDisplayPriceDifference,
} from "@/features/display-currency/hooks/use-display-money";
import { container, saleText, solidButton } from "../lib/styles";
import { wholeAmounts } from "../product/product-price";
import { BundleItem } from "./bundle-item";
import { BuyBar } from "./buy-bar";
import { Folds, richText, wordsOf } from "./folds";
import { BuyColumn } from "./buy-column";
import { splitColumns } from "./layout";
import { Notes } from "./notes";
import { ColourPicker, WordPicker } from "./option-picker";
import { PhotoWall } from "./photo-wall";
import { Trail, useViewed } from "./product-page";
import { Quantity } from "./quantity";
import { Reviews } from "./reviews";
import { SaveButton } from "./save-button";
import { Suggestions } from "./suggestions";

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
    // One product opens the bag by itself; a set is only known to the server.
    await dispatch(refreshCartAndHydrate());
    dispatch(openCart());
  };

  const price = pricing ? (
    pricing.saving > 0 ? (
      <>
        <span className={saleText}>{wholeAmounts(money(pricing.total))}</span>{" "}
        <s className="text-muted-foreground">
          <span className="sr-only">instead of </span>
          {wholeAmounts(money(pricing.separately))}
        </s>
      </>
    ) : (
      wholeAmounts(money(pricing.total))
    )
  ) : (
    `From ${wholeAmounts(money(bundle.priceRange.min))}`
  );

  const pieces = set.units.length;
  const deal =
    pricing && pricing.saving > 0
      ? `${pieces} pieces, ${wholeAmounts(gap(pricing.separately, pricing.total))} less than on their own`
      : set.isFixedPrice
        ? `${pieces} pieces, one price for the set`
        : bundle.discountPercent > 0
          ? `${pieces} pieces, ${bundle.discountPercent}% less than on their own`
          : `${pieces} pieces`;

  const button = (
    <button
      type="button"
      disabled={set.isAdding || soldOut}
      onClick={buy}
      className={`${solidButton} w-full lg:min-h-15 lg:text-[18px]`}
    >
      {soldOut ? "Sold out" : set.isAdding ? "Adding" : "Add to bag"}
    </button>
  );
  const saveItem = {
    id: product.id,
    slug: product.slug,
    name: bundle.name,
    regularPrice: String(pricing?.separately ?? bundle.priceRange.min),
    salePrice: pricing ? String(pricing.total) : null,
    onSale: !!pricing && pricing.saving > 0,
    image: photo,
  };

  const intro = product.short_description?.trim() || product.description || "";
  const introIsShort = wordsOf(intro).length <= 240;

  return (
    <>
      <div>
        <div className={splitColumns}>
          <PhotoWall
            photos={photos}
            name={bundle.name}
            single={config.ui?.product?.galleryVariant === "V3"}
            onPhone={<SaveButton item={saveItem} round />}
          />

          <BuyColumn>
            <Trail product={product} />
            <h1 className="font-heading text-[27px] leading-[1.1] font-normal tracking-[-0.015em] text-balance lg:mt-3 lg:text-[46px] lg:leading-[1.05]">
              {bundle.name}
            </h1>
            <p className="mt-1.5 text-[19px] lg:mt-3 lg:text-[26px]">{price}</p>
            <p className="mt-0.5 text-muted-foreground">{deal}</p>
            {intro ? (
              <div className="mt-4 max-w-[34rem] leading-[1.55] lg:mt-5">
                {introIsShort ? (
                  <div
                    className={richText}
                    dangerouslySetInnerHTML={{ __html: intro }}
                  />
                ) : (
                  <p className="line-clamp-3">{wordsOf(intro)}</p>
                )}
              </div>
            ) : null}

            {set.sharedChoices.length ? (
              <div
                id={SHARED_ID}
                className="mt-6 flex scroll-mt-32 flex-col gap-4 lg:mt-8"
              >
                {set.sharedChoices.map((o) => {
                  const picker = {
                    option: {
                      name: o.name,
                      options: o.values,
                      optionSwatches: o.swatches,
                    },
                    value:
                      o.values.find(
                        (v) =>
                          normOption(v) === normOption(set.sharedPicks[o.key]),
                      ) ?? null,
                    onPick: (v: string) => set.pickShared(o.key, v),
                    soldOut: (v: string) => o.stateOf(v) !== "in",
                  };
                  const note = (
                    <span className="text-muted-foreground">
                      For everything in the set
                    </span>
                  );
                  return o.colour ? (
                    <ColourPicker
                      key={o.key}
                      {...picker}
                      photoOf={() => null}
                      aside={note}
                    />
                  ) : (
                    <WordPicker
                      key={o.key}
                      {...picker}
                      asked={asked}
                      aside={note}
                    />
                  );
                })}
              </div>
            ) : null}

            <h2 className="mt-7 text-[18px] font-medium lg:mt-9 lg:text-[19px]">
              In the set
            </h2>
            <ul className="mt-3 border-t border-border">
              {set.units.map((unit) => (
                <BundleItem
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

            <div className="mt-5 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2">
              <Quantity
                value={set.qty}
                max={soldOut ? 1 : set.qtyCap}
                onChange={set.setQuantity}
                name={bundle.name}
              />
              <p aria-live="polite" className="text-muted-foreground">
                {!set.ready && blocker?.message
                  ? blocker.message
                  : set.maxBundles != null &&
                      set.maxBundles > 0 &&
                      set.maxBundles <= 5
                    ? `Only ${set.maxBundles} left`
                    : null}
              </p>
            </div>
            <div className="mt-4 hidden gap-2.5 lg:flex">
              <div className="flex-1">{button}</div>
              <SaveButton item={saveItem} />
            </div>

            <div className="mt-6 lg:mt-8">
              <Notes
                config={config}
                product={{ slug: product.slug, name: bundle.name }}
              />
              <Folds
                product={product}
                description={
                  product.short_description?.trim() || !introIsShort
                    ? product.description
                    : null
                }
                shown={introIsShort ? intro : undefined}
              />
            </div>
          </BuyColumn>
        </div>
        <BuyBar
          price={price}
          summary={
            // "Choose a size for Satin Pyjamas" is too long for here.
            set.ready ? `${pieces} pieces` : blocker?.message?.split(" for ")[0]
          }
        >
          {button}
        </BuyBar>
      </div>

      {afterDetails ? (
        <div className={`${container} pt-14 lg:pt-24`}>{afterDetails}</div>
      ) : null}
      {config.meta?.reviews !== false ? (
        <Reviews product={product} reviews={reviews} user={user} />
      ) : null}
      {recommendations ?? (
        <Suggestions
          product={product}
          related={relatedProducts}
          extras={extras}
          skip={bundle.components.map((c) => c.slug)}
        />
      )}
    </>
  );
}

/** Adire's page for a set of products sold together. */
export function BundlePage(props: Props) {
  return <Page key={props.bundle.id} {...props} />;
}
