"use client";

import { useRef, useState } from "react";
import type { ProductPageClient } from "@/themes/modave/product/product-page-client";
import { useDisplayLineMoney } from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { useBag } from "../../adire/bag/use-bag";
import { productPhotos } from "../../adire/lib/product-photos";
import { AskShop } from "../../adire/product-page/ask-shop";
import { writtenParts } from "../../adire/product-page/folds";
import { productNotes } from "../../adire/product-page/notes";
import { Trail, useViewed } from "../../adire/product-page/product-page";
import { SaveButton } from "../../adire/product-page/save-button";
import { SizeGuide } from "../../adire/product-page/size-guide";
import { usePaired } from "../../adire/product-page/use-paired";
import { useBuying } from "../../adire/product-page/use-buying";
import { wholeAmounts } from "../../adire/product/product-price";
import { canBeInLook } from "../../adire/product/use-look";
import {
  container,
  heading,
  outlineButton,
  solidButton,
  textLink,
} from "../lib/styles";
import { Options, StockLine } from "../product/options";
import { Price } from "../product/price";
import { Quantity } from "../product/quantity";
import { AskLine } from "./ask-line";
import { BuyBar, BuyNotes, BuyPanel } from "./buy-panel";
import { Details } from "./details";
import { Facts, factsOf } from "./facts";
import { Gallery } from "./gallery";
import { bleed, columns, page, top } from "./layout";
import { Reviews } from "./reviews";
import { Suggestions } from "./suggestions";
import { Intro, introOf, LaptopName, PhoneName, Said } from "./title";
import { Together } from "./together";

type Props = React.ComponentProps<typeof ProductPageClient>;

/** As many as stand beside this one in "Goes well together". */
const PAIRED = 2;

function Page({ product, relatedProducts, reviews, config, user }: Props) {
  const buying = useBuying(product);
  const { checkOut } = useBag();
  const [leaving, setLeaving] = useState(false);
  const { canSee } = useCanSeePrice();
  const money = useDisplayLineMoney();
  const choices = useRef<HTMLDivElement>(null);
  const extras = config.ui?.product?.page;
  const showReviews = config.meta?.reviews !== false;

  useViewed(
    product,
    product.images?.[0]?.src ?? null,
    Number(product.sale_price || product.regular_price || product.price || 0),
  );
  const paired = usePaired(product.id);

  const colour = buying.colour ? buying.picks[buying.colour.name] : null;
  const photos = productPhotos(product, colour, buying.colourPicked);
  const { facts, covered } = factsOf(product);
  const { intro, fits, description, shown } = introOf(product, !facts.length);
  const written = writtenParts({ product, description, shown }).filter(
    (p) => p.group === undefined || !covered.has(p.group),
  );

  const { price, quotes, unset, quantity } = buying;
  const sells = canSee || quotes;
  const gone = buying.exists && !buying.inStock && !quotes;
  const blocked = !buying.exists || gone;
  const busy = buying.adding || leaving;
  const minimum = Math.max(1, product.moq ?? 1);
  const together =
    gone || !canBeInLook(product)
      ? []
      : paired.filter(canBeInLook).slice(0, PAIRED);

  const each = Number.parseFloat(
    (price.onSale ? price.salePrice : price.regularPrice) ?? "",
  );
  const sum =
    canSee && !price.from && each > 0
      ? `, ${wholeAmounts(money(each, quantity))}`
      : "";
  const label = (add: string) =>
    quotes
      ? "Ask for a quote"
      : gone
        ? "Sold out"
        : buying.adding
          ? "Adding"
          : add;

  const toChoices = () =>
    choices.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  const buy = async () => {
    if (!(await buying.buy())) toChoices();
  };
  const buyNow = async () => {
    setLeaving(true);
    try {
      const done = await buying.buyNow();
      if (done === "added") await checkOut();
      if (done === "unpicked") toChoices();
    } finally {
      setLeaving(false);
    }
  };

  const howMany = (
    <Quantity
      tall
      value={quantity}
      min={minimum}
      max={quotes ? null : buying.left}
      onChange={buying.setQuantity}
      name={product.name}
    />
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
                name={product.name}
                corner={
                  <SaveButton
                    round
                    item={{
                      id: product.id,
                      slug: product.slug,
                      name: product.name,
                      regularPrice: product.regular_price,
                      salePrice: product.sale_price,
                      onSale: product.on_sale,
                      priceHtml: product.price_html,
                      image: product.images?.[0]?.src ?? null,
                      rating: Number(product.average_rating ?? 0),
                      reviews: product.rating_count ?? 0,
                    }}
                  />
                }
              />
            </div>
            <div className="min-w-0 max-lg:order-3 lg:mt-6 xl:mt-0">
              <LaptopName name={product.name} />
              <Said
                product={product}
                reviews={showReviews}
                className="mt-3 hidden lg:flex"
              />
              <Intro intro={intro} fits={fits} />
              <Facts facts={facts} />
              <AskLine
                slug={product.slug}
                name={product.name}
                off={extras?.askShop === false}
              />
            </div>
          </div>
          <div className="max-lg:order-4">
            <Together
              product={product}
              photo={buying.photo}
              buying={buying}
              others={together}
              onUnpicked={toChoices}
            />
          </div>
        </div>

        <BuyPanel className="max-lg:order-2">
          <div className="flex items-baseline justify-between gap-4">
            <Price size="page" {...price} />
            {gone ? (
              <p className="shrink-0 font-bold text-muted-foreground">
                Sold out
              </p>
            ) : quotes || !buying.exists ? null : (
              <p className="shrink-0 font-bold text-(color:--brand-ink) dark:text-foreground">
                In stock
              </p>
            )}
          </div>
          <PhoneName name={product.name} />
          <Said
            product={product}
            reviews={showReviews}
            className="mt-1.5 flex lg:hidden"
          />

          <div
            ref={choices}
            className="mt-3.5 scroll-mt-20 empty:hidden lg:mt-6"
          >
            <Options
              buying={buying}
              aside={(name) =>
                /size/i.test(name) ? (
                  <SizeGuide
                    product={product}
                    guide={extras?.sizeGuide}
                    linkClassName={`${textLink} text-[15px]`}
                    titleClassName={`${heading} text-[24px]`}
                  />
                ) : null
              }
            />
          </div>

          <div aria-live="polite" className="mt-3 empty:hidden">
            <StockLine buying={buying} />
          </div>
          {gone ? (
            <p className="mt-1">
              <AskShop
                slug={product.slug}
                name={product.name}
                message={`Hi, when will the ${product.name}${
                  buying.summary ? ` in ${buying.summary}` : ""
                } be back?`}
                className={textLink}
              >
                Ask us when it is back
              </AskShop>
            </p>
          ) : null}
          {minimum > 1 ? (
            <p className="mt-3 text-muted-foreground">Sold from {minimum}</p>
          ) : null}

          {sells ? (
            <div className="mt-6 hidden lg:block">
              <div
                className={
                  gone
                    ? "grid"
                    : "grid grid-cols-[136px_minmax(0,1fr)] gap-2.5 max-xl:grid-cols-[112px_minmax(0,1fr)]"
                }
              >
                {gone ? null : howMany}
                <button
                  type="button"
                  disabled={busy || blocked}
                  onClick={buy}
                  className={`${solidButton} min-h-14 px-3! text-[17px] font-bold`}
                >
                  {label("Add to cart")}
                </button>
              </div>
              {quotes || blocked ? null : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={buyNow}
                  className={`${outlineButton} mt-2.5 min-h-13 w-full font-bold text-(color:--brand-ink)! dark:text-foreground!`}
                >
                  {leaving ? "Taking you to checkout" : "Buy it now"}
                </button>
              )}
            </div>
          ) : null}

          <BuyNotes notes={productNotes(config)} />
        </BuyPanel>
      </div>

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

      <Suggestions
        product={product}
        products={[...paired, ...relatedProducts]}
        extras={extras}
        skip={together.map((p) => p.slug)}
      />

      {sells ? (
        <BuyBar>
          {gone ? null : (
            <div className="w-32 shrink-0 [&>div]:w-full">{howMany}</div>
          )}
          <button
            type="button"
            disabled={busy || blocked}
            onClick={buy}
            className={`${solidButton} min-h-13 flex-1 px-3! text-[17px] font-bold`}
          >
            {label(unset.length || !sum ? "Add to cart" : `Add${sum}`)}
          </button>
        </BuyBar>
      ) : null}
    </div>
  );
}

/** Balogun's product page: the photo, the facts, and buying side by side. */
export function ProductPage(props: Props) {
  // A fresh page for each product: nothing picked on the last one stays.
  return <Page key={props.product.id} {...props} />;
}
