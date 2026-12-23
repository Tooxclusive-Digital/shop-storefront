"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { ProductPageClient } from "@/themes/modave/product/product-page-client";
import type { Product } from "@/features/Products/types/products";
import { gaEvent } from "@/features/integrations/config/ga";
import { BoughtBy } from "@/features/reviews/ui/bought-by";
import { getCategoryHref } from "@/shared/utils/getCategoryHref";
import { productCategoryTrail } from "@/shared/utils/category-trail";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addRecentlyViewed } from "@/store/recentlyViewedSlice";
import { productPhotos } from "../lib/product-photos";
import { solidButton, textLink } from "../lib/styles";
import { ProductPrice } from "../product/product-price";
import { AskShop } from "./ask-shop";
import { BuyBar } from "./buy-bar";
import { Folds, richText, wordsOf } from "./folds";
import { Notes, savedNotes } from "./notes";
import { ColourPicker, WordPicker } from "./option-picker";
import { PhotoWall } from "./photo-wall";
import { Quantity } from "./quantity";
import { Reviews, REVIEWS_ID } from "./reviews";
import { SaveButton } from "./save-button";
import { SizeGuide } from "./size-guide";
import { Stars } from "./stars";
import { Suggestions } from "./suggestions";
import { useBuying } from "./use-buying";
import { BuyColumn } from "./buy-column";
import { splitColumns } from "./layout";

type Props = React.ComponentProps<typeof ProductPageClient>;

/** Longer than this and the top of the page shows only its start. */
const SHORT = 240;

const isSize = (name: string) => /size/i.test(name);

/** Where the product sits in the shop: its category and that one's parents. */
export function Trail({ product }: { product: Product }) {
  const trail = productCategoryTrail(product.categories);
  if (!trail.length) return null;
  return (
    <nav aria-label="Breadcrumb" className="hidden lg:block">
      <ol className="flex flex-wrap gap-x-2 text-[16px] text-muted-foreground">
        {trail.map((c, i) => (
          <li key={c.id}>
            {i ? <span className="mr-2">/</span> : null}
            <Link
              href={getCategoryHref(c)}
              className="underline-offset-4 hover:text-foreground hover:underline"
            >
              {c.name}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Counts the visit, once, and remembers it for "You looked at". */
export function useViewed(
  product: Product,
  image: string | null,
  value: number,
) {
  const dispatch = useAppDispatch();
  const currency = useAppSelector((s) => s.runtimeConfig.currency.code);
  const counted = useRef(false);
  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    gaEvent("view_item", {
      currency,
      value,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          item_category: product.categories?.[0]?.name ?? undefined,
          price: value,
          quantity: 1,
        },
      ],
    });
    dispatch(
      addRecentlyViewed({
        id: product.id,
        slug: product.slug,
        name: product.name,
        regularPrice: product.regular_price || null,
        salePrice: product.sale_price || null,
        onSale: product.on_sale ?? false,
        priceHtml: product.price_html ?? null,
        averageRating: Number(product.average_rating ?? 0),
        ratingCount: product.rating_count ?? null,
        image,
      }),
    );
  }, [currency, dispatch, image, product, value]);
}

function Page({ product, relatedProducts, reviews, config, user }: Props) {
  const buying = useBuying(product);
  const choices = useRef<HTMLDivElement>(null);
  const ui = config.ui?.product;
  const extras = ui?.page;
  const showReviews = config.meta?.reviews !== false;
  const colour = buying.colour ? buying.picks[buying.colour.name] : null;

  useViewed(
    product,
    product.images?.[0]?.src ?? null,
    Number(product.sale_price || product.regular_price || product.price || 0),
  );

  const photos = productPhotos(product, colour, buying.colourPicked);
  const rating = Number(product.average_rating ?? 0);
  const minimum = Math.max(1, product.moq ?? 1);

  const intro = product.short_description?.trim() || product.description || "";
  const introIsShort = wordsOf(intro).length <= SHORT;
  const inFull =
    product.short_description?.trim() || !introIsShort
      ? product.description
      : null;

  const next = buying.unset[0];
  const gone = buying.exists && !buying.inStock && !buying.quotes;
  const blocked = !buying.exists || gone;
  const label = buying.quotes
    ? "Ask for a quote"
    : gone
      ? "Sold out"
      : buying.adding
        ? "Adding"
        : "Add to bag";

  const buy = async () => {
    if (!(await buying.buy()))
      choices.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const button = (
    <button
      type="button"
      disabled={buying.adding || blocked}
      onClick={buy}
      className={`${solidButton} w-full lg:min-h-15 lg:text-[18px]`}
    >
      {label}
    </button>
  );
  const price = <ProductPrice {...buying.price} />;
  const saveItem = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    regularPrice: product.regular_price,
    salePrice: product.sale_price,
    onSale: product.on_sale,
    priceHtml: product.price_html,
    image: product.images?.[0]?.src ?? null,
    rating,
    reviews: product.rating_count ?? 0,
  };
  const note = savedNotes(extras).find((n) => n.icon === "delivery");
  const delivery = [note?.title, note?.text].filter(Boolean).join(": ");

  return (
    <>
      <div>
        <div className={splitColumns}>
          <PhotoWall
            photos={photos}
            name={product.name}
            single={ui?.galleryVariant === "V3"}
            onPhone={<SaveButton item={saveItem} round />}
          />

          <BuyColumn>
            <Trail product={product} />
            <div className="flex items-baseline justify-between gap-5 lg:mt-3 lg:block">
              <h1 className="font-heading text-[27px] leading-[1.1] font-normal tracking-[-0.015em] text-balance lg:text-[46px] lg:leading-[1.05]">
                {product.name}
              </h1>
              <p className="shrink-0 text-right text-[19px] max-lg:max-w-[50%] lg:mt-3 lg:text-left lg:text-[26px]">
                {price}
              </p>
            </div>

            {showReviews && rating > 0 && product.rating_count > 0 ? (
              <a
                href={`#${REVIEWS_ID}`}
                className="mt-2 inline-flex items-center gap-2 underline-offset-4 hover:underline lg:mt-3"
              >
                <Stars rating={rating} />
                <span>
                  {product.rating_count}{" "}
                  {product.rating_count === 1 ? "review" : "reviews"}
                </span>
              </a>
            ) : null}
            {product.bought_by ? (
              <p className="mt-1">
                <BoughtBy count={product.bought_by} className="text-[16px]" />
              </p>
            ) : null}
            {delivery ? (
              <p className="mt-1 text-muted-foreground lg:hidden">{delivery}</p>
            ) : null}

            {/* On a phone the choices come first and the words after them. */}
            <div className="flex flex-col">
              {intro ? (
                <div className="mt-6 max-w-[34rem] leading-[1.55] max-lg:order-3 lg:mt-5">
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

              {buying.options.length ? (
                <div
                  ref={choices}
                  className="mt-4 flex scroll-mt-28 scroll-mb-28 flex-col gap-4 lg:mt-8 lg:gap-7"
                >
                  {buying.options.map((o) =>
                    o === buying.colour ? (
                      <ColourPicker
                        key={o.name}
                        option={o}
                        value={buying.picks[o.name]}
                        onPick={(v) => buying.pick(o.name, v)}
                        photoOf={(v) => buying.photoOf(o.name, v)}
                        soldOut={(v) => buying.soldOut(o.name, v)}
                      />
                    ) : (
                      <WordPicker
                        key={o.name}
                        option={o}
                        value={buying.picks[o.name]}
                        onPick={(v) => buying.pick(o.name, v)}
                        soldOut={(v) => buying.soldOut(o.name, v)}
                        asked={buying.asked}
                        aside={
                          isSize(o.name) ? (
                            <SizeGuide
                              product={product}
                              guide={extras?.sizeGuide}
                            />
                          ) : null
                        }
                      />
                    ),
                  )}
                </div>
              ) : null}

              <div aria-live="polite" className="mt-2.5 empty:hidden">
                {!buying.exists ? (
                  <p className="text-destructive">
                    It does not come in that combination. Try another.
                  </p>
                ) : gone ? (
                  <p>
                    {buying.soldOutValue
                      ? `${buying.soldOutValue} is sold out.`
                      : "Sold out for now."}{" "}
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
                ) : buying.left !== null &&
                  buying.left > 0 &&
                  buying.left <= 5 ? (
                  <p>Only {buying.left} left</p>
                ) : null}
              </div>

              {minimum > 1 || buying.quotes ? (
                <div className="mt-5 flex items-center gap-4">
                  <Quantity
                    value={buying.quantity}
                    min={minimum}
                    max={buying.quotes ? null : buying.left}
                    onChange={buying.setQuantity}
                    name={product.name}
                  />
                  {minimum > 1 ? (
                    <span className="text-muted-foreground">
                      Sold from {minimum}
                    </span>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-6 hidden gap-2.5 lg:flex">
                <div className="flex-1">{button}</div>
                <SaveButton item={saveItem} />
              </div>
            </div>

            <div className="mt-6 lg:mt-8">
              <Notes config={config} product={product} />
              <Folds
                product={product}
                description={inFull}
                shown={introIsShort ? intro : undefined}
              />
            </div>
          </BuyColumn>
        </div>
        <BuyBar
          price={price}
          summary={
            next ? `Choose a ${next.name.toLowerCase()}` : buying.summary
          }
        >
          {button}
        </BuyBar>
      </div>

      {showReviews ? (
        <Reviews product={product} reviews={reviews} user={user} />
      ) : null}
      <Suggestions
        product={product}
        related={relatedProducts}
        extras={extras}
      />
    </>
  );
}

/** Adire's product page: the photos, and everything needed to buy beside them. */
export function ProductPage(props: Props) {
  // A fresh page for each product: nothing picked on the last one stays.
  return <Page key={props.product.id} {...props} />;
}
