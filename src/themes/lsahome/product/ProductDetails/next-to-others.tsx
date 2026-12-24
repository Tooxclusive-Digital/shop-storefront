"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInView } from "framer-motion";
import type { Product } from "@/features/Products/types/products";
import { normOption, optionStock } from "@/features/Products/lib/variant-options";
import { useDisplayMoney } from "@/features/display-currency/hooks/use-display-money";
import { wholeAmounts } from "@/shared/utils/format-money";
import { isProductInStock } from "@/shared/utils/product-stock";
import { useAppDispatch } from "@/store/hooks";
import { addCompare } from "@/store/compareSlice";
import { h2, h3 } from "../../home/bed/styles";
import { useFullProducts } from "../ProductCompare/use-compare";
import { manyOf, type ProductKind } from "../facts/kind";
import { canDraw, sizesOf, type ProductSize } from "../facts/measure";
import { SizeDrawing, photosToCut, scaleFor } from "./size-drawing";
import { inSentence } from "./stock-line";

/** Baskets and boxes: things whose size is hard to picture. */
const standing = (product: Product) => {
  const sizes = sizesOf(product);
  return canDraw(product, sizes) && sizes.every((s) => !s.measure!.flat)
    ? sizes
    : null;
};

const named = (sizes: ProductSize[], name: string) =>
  sizes.find((s) => normOption(s.name) === normOption(name));

/** What one size of a product costs and whether it's in stock. */
function offer(product: Product, size: ProductSize) {
  const option = product.attributes?.find((a) =>
    a.options.includes(size.value),
  );
  const v = option
    ? product.variations?.find((x) =>
        x.attributes?.some(
          (a) => normOption(a.option) === normOption(size.value),
        ),
      )
    : null;
  const from = v ?? product;
  return {
    price: Number(
      (from.on_sale && from.sale_price) || from.regular_price || from.price || 0,
    ),
    out: option
      ? optionStock(product.variations, {}, option.name, size.value) === "out"
      : !isProductInStock(product),
  };
}

/**
 * The same size of three baskets, side by side and to scale. Shown only
 * for things that stand up and were measured, and only when another one
 * comes in a size of the same name.
 */
export function NextToOthers({
  product,
  kind,
  alike,
  pickedSize,
}: {
  product: Product;
  kind: ProductKind;
  /** Others of the same kind, as the page's list has them. */
  alike: Product[];
  pickedSize: string | null;
}) {
  const own = useMemo(() => standing(product), [product]);
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "600px 0px" });
  // The page's list leaves out the measurements, so the others are asked
  // for whole, once this part is close.
  const slugs = own ? alike.slice(0, 4).map((p) => p.slug) : [];
  const others = useFullProducts(slugs, near);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const money = useDisplayMoney();

  if (!own) return null;

  const measured = others.flatMap((q) => {
    const sizes = q.data ? standing(q.data) : null;
    return q.data && sizes ? [{ product: q.data, sizes }] : [];
  });
  /** The size most of them share, the picked one if it's as many. */
  const names = [
    ...own.filter((s) => normOption(s.value) === normOption(pickedSize)),
    ...own,
  ].map((s) => s.name);
  let name = names[0];
  const sharing = (n: string) =>
    measured.filter((m) => named(m.sizes, n)).length;
  for (const n of names) if (sharing(n) > sharing(name)) name = n;

  const shown = [
    { product, sizes: own },
    ...measured.filter((m) => named(m.sizes, name)).slice(0, 2),
  ].map((m) => ({ product: m.product, size: named(m.sizes, name)! }));

  if (shown.length < 2) return <div ref={ref} />;

  const count = shown.length === 2 ? "both" : "all three";
  const compareAll = () => {
    for (const { product: p } of shown) {
      dispatch(
        addCompare({
          id: p.id,
          slug: p.slug,
          name: p.name,
          image: p.images?.[0]?.src ?? null,
          kind,
        }),
      );
    }
    router.push("/compare");
  };

  return (
    <section
      ref={ref}
      className="bg-(--sand) px-(--pad) py-[clamp(40px,4.7vw,72px)]"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-7.5 gap-y-3.5">
        <div>
          <h2 className={h2}>Next to our other {manyOf(kind)}</h2>
          <p className="mt-3">
            Drawn to scale{name ? `, ${count} in ${inSentence(name)}` : ""}.
          </p>
        </div>
        <button
          type="button"
          onClick={compareAll}
          className="inline-flex min-h-14 cursor-pointer items-center justify-center rounded-xs border-[1.5px] border-foreground px-7 font-semibold transition-colors hover:bg-foreground hover:text-background max-md:w-full"
        >
          Compare {count}
        </button>
      </div>

      <div className="@container -mx-5 mt-[clamp(24px,2.6vw,40px)] md:mx-0">
        <div
          className="grid"
          style={
            {
              gridTemplateColumns: `repeat(${shown.length}, minmax(0, 1fr))`,
              "--s": scaleFor(
                shown.map((s) => s.size.measure!),
                { gap: 10, largest: 6, tallest: 300 },
              ),
            } as React.CSSProperties
          }
        >
          {/* All the drawings, then all the words: one shelf runs under
              the three however much there is to say about each. */}
          {shown.map(({ product: p, size }) => (
            <div
              key={p.id}
              className="flex items-end justify-center border-b-9 border-(--shelf)"
            >
              <SizeDrawing
                product={p}
                measure={size.measure!}
                photos={photosToCut(p)}
              />
            </div>
          ))}
          {shown.map(({ product: p, size }) => {
            const { price, out } = offer(p, size);
            return (
              <div
                key={p.id}
                className="px-2.5 pt-5 text-center text-sm md:text-base"
              >
                <p className={h3}>
                  {p === product ? (
                    p.name
                  ) : (
                    <Link
                      href={`/products/${p.slug}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {p.name}
                    </Link>
                  )}
                </p>
                <p className="mt-1.5">{size.measure!.text}</p>
                {price ? (
                  <p className="font-bold">{wholeAmounts(money(price))}</p>
                ) : null}
                {out ? <p className="text-muted-foreground">Sold out</p> : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
