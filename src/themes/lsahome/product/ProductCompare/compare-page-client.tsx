"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  clearCompare,
  removeCompare,
  selectCompareItems,
  type CompareItem,
} from "@/store/compareSlice";
import { usePriceDisplay } from "@/shared/hooks/use-price-display";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { cleanPriceHtml } from "@/shared/utils/cleanPriceHtml";
import { Button } from "@/shared/ui/button";
import { isProductInStock } from "@/shared/utils/product-stock";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { ScrollReveal } from "@/shared/animations/scroll-reveal";
import { QuickViewDialog } from "../ProductQuickView/quick-view-modal";

/** Rows are declared as data so the header column and each product
 *  column stay in lockstep — adding a row means adding one entry here,
 *  not editing markup in two places. */
type Row = {
  label: string;
  render: (item: CompareItem) => React.ReactNode;
};

export function ComparePageClient() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCompareItems);
  const formatPrice = usePriceDisplay();
  const { canSee } = useCanSeePrice();
  // Holds the product whose Quick View is open — one dialog for the whole
  // table rather than one per row.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [quickViewProduct, setQuickViewProduct] = useState<any>(null);
  // Items come from localStorage; render the empty state until hydrated
  // so the server and first client pass agree on the markup.
  const hydrated = useHydrated();

  const rows: Row[] = [
    {
      label: "Category",
      render: (item) =>
        item.category ? (
          <span className="text-muted-foreground">{item.category}</span>
        ) : (
          <span className="text-muted-foreground">–</span>
        ),
    },
    {
      label: "Color",
      render: (item) =>
        item.colors && item.colors.length > 0 ? (
          <span className="text-muted-foreground">
            {item.colors.join(", ")}
          </span>
        ) : (
          <span className="text-muted-foreground">–</span>
        ),
    },
    {
      label: "Availability",
      // Recomputed from the stored product where possible rather than
      // trusting the flag captured at add time — an entry saved before a
      // restock would otherwise stay wrong indefinitely.
      render: (item) => {
        const inStock = item.product
          ? isProductInStock(item.product)
          : item.inStock;

        if (inStock === undefined) {
          return <span className="text-muted-foreground">–</span>;
        }
        return inStock ? (
          <span className="text-muted-foreground">In stock</span>
        ) : (
          <span className="font-medium text-destructive">Out of stock</span>
        );
      },
    },
    {
      label: "Buy",
      // Quick View rather than a link to the PDP: the whole point of the
      // table is side-by-side evaluation, and navigating away loses that
      // context. Falls back to a PDP link only when the stored entry
      // predates the full product being kept (see compareSlice).
      render: (item) =>
        item.product ? (
          <Button size="sm" onClick={() => setQuickViewProduct(item.product)}>
            Quick view
          </Button>
        ) : (
          <Link href={item.slug ? `/products/${item.slug}` : "#"}>
            <Button size="sm" variant="outline">
              View product
            </Button>
          </Link>
        ),
    },
    {
      label: "Price",
      render: (item) => {
        if (!canSee) {
          return <span className="text-muted-foreground">–</span>;
        }
        // cleanPriceHtml returns null for empty/garbage input, so fall
        // through to the numeric prices rather than rendering nothing.
        const cleaned = cleanPriceHtml(item.priceHtml);
        if (cleaned) {
          return (
            <span
              className="text-lg font-semibold"
              dangerouslySetInnerHTML={{ __html: cleaned }}
            />
          );
        }
        const price = item.onSale ? item.salePrice : item.regularPrice;
        return (
          <span className="text-lg font-semibold">
            {price ? formatPrice(price) : "–"}
          </span>
        );
      },
    },
  ];

  // Pre-hydration the item count is not known yet, so the heading renders
  // alone — telling someone who *does* have items that they have none,
  // even for a frame, is worse than showing nothing.
  if (!hydrated) {
    return (
      <div className="mx-auto w-[95%] max-w-352 py-20 text-center">
        <h1 className="font-heading text-3xl font-semibold md:text-4xl">
          Compare
        </h1>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto w-[95%] max-w-352 py-20 text-center">
        <h1 className="font-heading text-3xl font-semibold md:text-4xl">
          Compare
        </h1>
        <p className="mt-4 text-muted-foreground">
          You haven&apos;t added anything to compare yet.
        </p>
        <Link href="/shop" className="mt-8 inline-block">
          <Button>Continue shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-[95%] max-w-352 py-12 md:py-16">
      <div className="text-center">
        <h1 className="font-heading text-3xl font-semibold md:text-4xl">
          Compare
        </h1>
      </div>

      <ScrollReveal className="mt-10">
        {/* Scrolls horizontally on narrow screens, but with the
            scrollbar chrome hidden — the visible track sat directly under
            the table and read as a stray rule across the page. Scrolling
            itself (trackpad, touch, shift-wheel) is unaffected. */}
        <div className="max-w-full overflow-x-auto no-scrollbar">
          <table className="w-full border-collapse">
            <caption className="sr-only">
              Comparing {items.length} products by availability, colour and
              price
            </caption>
            <thead>
              <tr>
                <th scope="col" className="w-28 border p-4 md:w-40">
                  <span className="sr-only">Attribute</span>
                </th>
                {items.map((item) => (
                  <th
                    key={item.id}
                    scope="col"
                    className="relative border p-4 align-top font-normal"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          removeCompare({ id: item.id, slug: item.slug }),
                        )
                      }
                      aria-label={`Remove ${item.name} from compare`}
                      className="absolute right-2 top-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>

                    <Link
                      href={item.slug ? `/products/${item.slug}` : "#"}
                      className="group block"
                    >
                      <span className="relative mx-auto block aspect-[4/5] w-40 overflow-hidden bg-muted">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="160px"
                            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                          />
                        ) : null}
                      </span>
                      <span className="mt-4 block text-center text-sm font-medium md:text-base">
                        {item.name}
                      </span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th
                    scope="row"
                    className="border p-4 text-left text-sm font-semibold"
                  >
                    {row.label}
                  </th>
                  {items.map((item) => (
                    <td
                      key={item.id}
                      className="border p-4 text-center text-sm"
                    >
                      {row.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ScrollReveal>

      <div className="mt-8 flex justify-center">
        <Button variant="outline" onClick={() => dispatch(clearCompare())}>
          Clear all
        </Button>
      </div>

      <QuickViewDialog
        open={!!quickViewProduct}
        product={quickViewProduct}
        onOpenChange={(open) => {
          if (!open) setQuickViewProduct(null);
        }}
      />
    </div>
  );
}
