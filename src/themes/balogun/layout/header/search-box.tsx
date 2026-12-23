"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Search } from "lucide-react";
import type { Product } from "@/features/Products/types/products";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { ProductPrice } from "../../../adire/product/product-price";
import { categoryOfPath } from "../../lib/pages";
import {
  fieldCorners,
  photoCorners,
  solidButton,
  textLink,
} from "../../lib/styles";
import type { MenuCategory } from "./menu";
import { quickSearch } from "./quick-search";

/** The search field, for the phone's Search button to put the cursor in. */
export const SEARCH_FIELD = "balogun-search";

type Props = {
  categories: MenuCategory[];
  storeName: string;
  /** On a phone's inner pages: one plain field beside the back button. */
  slim: boolean;
  className?: string;
};

type Found = { asked: string; products: Product[] };

/**
 * The shop's search, always open in the header. It looks through one
 * category or all of them, and shows what it finds as the shopper types.
 */
export function SearchBox(props: Props) {
  return (
    <Suspense fallback={<Field {...props} words="" where={null} />}>
      <FromAddress {...props} />
    </Suspense>
  );
}

/** Starts from the page the shopper is on: its category, or its search. */
function FromAddress(props: Props) {
  const pathname = usePathname();
  const params = useSearchParams();
  const searching = pathname === "/search";
  const words = searching ? (params.get("q") ?? "") : "";
  const where = searching ? params.get("in") : categoryOfPath(pathname);
  return (
    <Field
      key={`${pathname}|${words}|${where ?? ""}`}
      {...props}
      words={words}
      where={where}
    />
  );
}

function Field({
  categories,
  storeName,
  slim,
  className = "",
  words,
  where,
}: Props & { words: string; where: string | null }) {
  const router = useRouter();
  const box = useRef<HTMLFormElement>(null);
  const [q, setQ] = useState(words);
  const [category, setCategory] = useState(
    categories.some((c) => c.slug === where) ? where : null,
  );
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<Found | null>(null);
  const request = useRef(0);

  const query = q.trim();
  const asked = `${category ?? ""}|${query}`;
  const picked = categories.find((c) => c.slug === category);
  const main = categories.filter((c) => !c.parentId || c.slug === category);

  useEffect(() => {
    const id = ++request.current;
    if (!open || !query) return;
    const wait = window.setTimeout(async () => {
      let products: Product[] = [];
      try {
        products = await quickSearch(query, category);
      } catch {
        // Shown as no matches; the full search page is one press away.
      }
      if (id === request.current)
        setFound({ asked: `${category ?? ""}|${query}`, products });
    }, 200);
    return () => window.clearTimeout(wait);
  }, [open, query, category]);

  const address = `/search?${new URLSearchParams({
    q: query,
    ...(category ? { in: category } : {}),
  })}`;
  const leave = () => {
    setOpen(false);
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
  };

  // The last results stay up while the next ones load.
  const products = found?.products ?? [];
  const names = query
    ? categories
        .filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 4)
    : [];
  const showing = open && !!query && !!found;

  return (
    <form
      ref={box}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (!query) return;
        router.push(address);
        leave();
      }}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      onBlur={(e) => {
        if (!box.current?.contains(e.relatedTarget)) setOpen(false);
      }}
      className={`min-w-0 text-foreground lg:relative ${className}`}
    >
      <div
        className={`flex overflow-hidden bg-background focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-current ${fieldCorners} ${
          slim ? "h-11 lg:h-[50px]" : "h-12 lg:h-[50px]"
        }`}
      >
        <label className="relative hidden shrink-0 bg-secondary text-secondary-foreground lg:block">
          <span className="sr-only">Look in</span>
          <select
            value={category ?? ""}
            onChange={(e) => setCategory(e.target.value || null)}
            className="h-full max-w-40 cursor-pointer [field-sizing:content] appearance-none truncate bg-transparent pr-9 pl-3.5 text-[15px] font-medium outline-none"
          >
            <option value="">All</option>
            {main.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
          />
        </label>
        <label htmlFor={SEARCH_FIELD} className="sr-only">
          Search {picked?.name ?? storeName}
        </label>
        <div className="relative min-w-0 flex-1">
          <input
            id={SEARCH_FIELD}
            type="search"
            autoComplete="off"
            enterKeyHint="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            className="size-full bg-transparent px-3.5 text-[16px] outline-none lg:px-4 [&::-webkit-search-cancel-button]:hidden"
          />
          {/* Not a placeholder, so a phone can have a shorter one. */}
          {q ? null : (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center px-3.5 text-[16px] text-muted-foreground lg:px-4"
            >
              <span className={`truncate ${slim ? "max-lg:hidden" : ""}`}>
                {picked
                  ? `Search in ${picked.name}`
                  : "Search products and categories"}
              </span>
              {slim ? (
                <span className="truncate lg:hidden">
                  Search {picked ? `in ${picked.name}` : storeName}
                </span>
              ) : null}
            </span>
          )}
        </div>
        <button
          type="submit"
          aria-label="Search"
          className={`grid shrink-0 cursor-pointer place-items-center lg:w-[60px] lg:bg-accent lg:text-accent-foreground ${
            slim ? "w-11" : "w-[52px] bg-accent text-accent-foreground"
          }`}
        >
          <Search className="size-[21px]" strokeWidth={2} aria-hidden />
        </button>
      </div>

      {showing ? (
        <div className="absolute inset-x-0 top-full z-50 overflow-y-auto border-border bg-background p-3.5 text-[15px] shadow-[0_24px_48px_-24px] shadow-foreground/50 max-lg:h-[calc(100dvh-3.75rem)] max-lg:border-t max-lg:pb-24 lg:mt-2 lg:max-h-[70vh] lg:border lg:p-3 lg:rounded-[calc(var(--radius)*1.2)]">
          <p role="status" className="sr-only">
            {products.length
              ? `${products.length} ${products.length === 1 ? "product" : "products"} found`
              : "No products found"}
          </p>
          {names.length ? (
            <ul className="mb-2 flex flex-wrap gap-x-5 px-1.5">
              {names.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/collections/${c.slug}`}
                    onClick={leave}
                    className={`${textLink} inline-block py-2`}
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          {products.length ? (
            <>
              <ul className="lg:grid lg:grid-cols-2 lg:gap-x-3">
                {products.slice(0, 6).map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/products/${p.slug}`}
                      onClick={leave}
                      className={`group grid grid-cols-[60px_1fr] items-center gap-3 p-1.5 hover:bg-secondary ${photoCorners}`}
                    >
                      <span
                        className={`relative block h-[72px] overflow-hidden bg-secondary ${photoCorners}`}
                      >
                        <Image
                          src={p.images?.[0]?.src || PRODUCT_IMAGE_PLACEHOLDER}
                          alt=""
                          fill
                          sizes="60px"
                          className="object-cover"
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[16px] font-bold">
                          <ProductPrice
                            regularPrice={p.regular_price}
                            salePrice={p.sale_price}
                            onSale={p.on_sale}
                            priceHtml={p.price_html}
                          />
                        </span>
                        <span className="line-clamp-2 leading-[1.35] font-medium">
                          {p.name}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={address}
                onClick={leave}
                className={`${solidButton} mt-3 w-full`}
              >
                See everything for “{query}”
              </Link>
            </>
          ) : found?.asked === asked ? (
            <p className="px-1.5 py-2">
              Nothing matches “{query}”{picked ? ` in ${picked.name}` : ""}. Try
              a shorter word
              {picked ? (
                <>
                  , or{" "}
                  <button
                    type="button"
                    onClick={() => setCategory(null)}
                    className={`${textLink} cursor-pointer`}
                  >
                    look in the whole shop
                  </button>
                </>
              ) : null}
              .
            </p>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
