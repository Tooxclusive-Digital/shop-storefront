"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import type { NavItem } from "@/config/types/header-types";
import type { Product } from "@/features/Products/types/products";
import { searchProductsQuickAction } from "@/features/Products/actions/search-products";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { Sheet, SheetContent, SheetTitle } from "@/shared/ui/sheet";
import { ProductPrice } from "../../product/product-price";
import { container, iconButton, solidButton } from "../../lib/styles";
import { useReturnFocus } from "../../lib/use-return-focus";

type Results = { query: string; products: Product[] };

/** Search from the header: results with photos as the shopper types. */
export function SearchPanel({
  open,
  onOpenChange,
  items,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: NavItem[];
}) {
  const focus = useReturnFocus();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        {...focus}
        side="top"
        hideClose
        aria-describedby={undefined}
        className="max-h-dvh gap-0 overflow-y-auto border-0 bg-background text-[17px] text-foreground max-lg:h-dvh"
      >
        <SheetTitle className="sr-only">Search</SheetTitle>
        <SearchBody items={items} onDone={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
}

function SearchBody({
  items,
  onDone,
}: {
  items: NavItem[];
  onDone: () => void;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Results | null>(null);
  const request = useRef(0);
  const query = q.trim();

  useEffect(() => {
    const id = ++request.current;
    if (!query) return;
    const wait = window.setTimeout(async () => {
      let products: Product[] = [];
      try {
        products = (await searchProductsQuickAction(query)) ?? [];
      } catch {
        // Shown as no matches; the full search page is one press away.
      }
      if (id === request.current) setResults({ query, products });
    }, 200);
    return () => window.clearTimeout(wait);
  }, [query]);

  const seeAll = () => {
    if (!query) return;
    router.push(`/search?q=${encodeURIComponent(query)}`);
    onDone();
  };

  // The last results stay up while the next ones load.
  const shown = query ? results : null;

  return (
    <div className={`${container} pt-3 pb-8 lg:pt-6 lg:pb-12`}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          seeAll();
        }}
        className="flex items-center gap-3 border-b border-foreground"
      >
        <Search className="size-6 shrink-0" strokeWidth={1.5} aria-hidden />
        <label htmlFor="adire-search" className="sr-only">
          Search
        </label>
        <input
          id="adire-search"
          type="search"
          autoFocus
          autoComplete="off"
          enterKeyHint="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="What are you looking for?"
          className="h-14 min-w-0 flex-1 bg-transparent text-[22px] outline-none placeholder:text-muted-foreground lg:h-18 lg:text-[34px] [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="button"
          className={iconButton}
          aria-label="Close search"
          onClick={onDone}
        >
          <X className="size-6" strokeWidth={1.5} />
        </button>
      </form>

      <div aria-live="polite">
        {shown?.products.length ? (
          <>
            <ul className="mt-6 grid gap-4 lg:mt-8 lg:grid-cols-6 lg:gap-6">
              {shown.products.slice(0, 6).map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/products/${p.slug}`}
                    onClick={onDone}
                    className="group grid grid-cols-[76px_1fr] items-center gap-4 lg:block"
                  >
                    <span className="relative block aspect-4/5 bg-secondary">
                      <Image
                        src={p.images?.[0]?.src || PRODUCT_IMAGE_PLACEHOLDER}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 16vw, 76px"
                        className="object-cover"
                      />
                    </span>
                    <span className="block lg:mt-3">
                      <span className="block leading-[1.35] font-medium underline-offset-4 group-hover:underline">
                        {p.name}
                      </span>
                      <span className="mt-0.5 block">
                        <ProductPrice
                          regularPrice={p.regular_price}
                          salePrice={p.sale_price}
                          onSale={p.on_sale}
                          priceHtml={p.price_html}
                        />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={seeAll}
              className={`${solidButton} mt-8 max-lg:w-full`}
            >
              See everything for “{query}”
            </button>
          </>
        ) : shown && shown.query === query ? (
          <p className="mt-6">
            Nothing matches “{query}”. Try a shorter word, or look through:
          </p>
        ) : null}
      </div>

      {!shown?.products.length && items.length ? (
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
          {items.map((item) => (
            <li key={`${item.label}:${item.href}`}>
              <Link
                href={item.href}
                onClick={onDone}
                className="block py-2 underline underline-offset-[5px]"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
