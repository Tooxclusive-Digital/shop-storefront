"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LayoutGrid, Search } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { searchProductsQuickAction } from "@/features/Products/actions/search-products";
import {
  listSearchCategoriesAction,
  type SearchCategory,
} from "@/features/Collections/actions/search-categories";
import {
  useDisplayPriceDisplay,
  useDisplayPriceHtml,
} from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { cleanPriceHtml } from "@/shared/utils/cleanPriceHtml";

const HISTORY_KEY = "venam:search-history";
const HISTORY_LIMIT = 8;

// Shown in place of history for first-time visitors with nothing saved yet.

function readHistory(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((v) => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}

function writeHistory(history: string[]) {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // Storage unavailable (private mode, quota) — history just won't persist.
  }
}

type QuickProduct = {
  id: string | number;
  name?: string;
  title?: string;
  slug?: string;
  href?: string;
  images?: Array<{ src?: string; url?: string; alt?: string }>;
  image?: { src?: string; url?: string; alt?: string };
  price?: string;
  priceHtml?: string;
  price_html?: string;
  regularPrice?: string;
  regular_price?: string;
  salePrice?: string;
  sale_price?: string;
};

export function HeaderSearch({
  onClose,
  placeholder = "What are you looking for?",
}: {
  onClose?: () => void;
  placeholder?: string;
}) {
  const router = useRouter();

  const { canSee, rule, isLoggedIn, priceRange } = useCanSeePrice();
  const formatPrice = useDisplayPriceDisplay();
  const displayPriceHtml = useDisplayPriceHtml();

  const [q, setQ] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [results, setResults] = React.useState<QuickProduct[]>([]);
  const [history, setHistory] = React.useState<string[]>([]);
  // The store's own categories for the empty state. This list used to be
  // four fixed "popular searches" (Bath, Bathrobe, Mattress, Towel) carried
  // over from lsahome, so every venam store suggested bedding.
  const [categories, setCategories] = React.useState<SearchCategory[]>([]);
  const lastReqId = React.useRef(0);
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    setHistory(readHistory());
  }, []);

  React.useEffect(() => {
    let live = true;
    listSearchCategoriesAction()
      .then((list) => {
        if (live) setCategories(list);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const addToHistory = React.useCallback((query: string) => {
    setHistory((prev) => {
      const next = [query, ...prev.filter((v) => v !== query)].slice(
        0,
        HISTORY_LIMIT,
      );
      writeHistory(next);
      return next;
    });
  }, []);

  const clearHistory = () => {
    setHistory([]);
    writeHistory([]);
  };

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        onClose?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  React.useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const el = rootRef.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  React.useEffect(() => {
    const query = q.trim();

    if (!query) {
      setResults([]);
      setLoading(false);
      return;
    }

    setOpen(true);
    setLoading(true);

    const id = ++lastReqId.current;

    const t = window.setTimeout(async () => {
      try {
        const data = (await searchProductsQuickAction(query)) as QuickProduct[];
        if (id === lastReqId.current) {
          setResults(Array.isArray(data) ? data : []);
        }
      } catch {
        if (id === lastReqId.current) setResults([]);
      } finally {
        if (id === lastReqId.current) setLoading(false);
      }
    }, 200);

    return () => window.clearTimeout(t);
  }, [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = q.trim();
    if (!query) return;

    addToHistory(query);
    router.push(`/search?q=${encodeURIComponent(query)}`);
    setOpen(false);
    onClose?.();
  };

  const viewAll = () => {
    const query = q.trim();
    if (!query) return;
    addToHistory(query);
    router.push(`/search?q=${encodeURIComponent(query)}`);
    setOpen(false);
    onClose?.();
  };

  const applyHistoryTerm = (term: string) => {
    setQ(term);
    addToHistory(term);
    router.push(`/search?q=${encodeURIComponent(term)}`);
    setOpen(false);
    onClose?.();
  };

  const getLabel = (p: QuickProduct) => p.name ?? p.title ?? "Product";

  const getHref = (p: QuickProduct) =>
    p.href ?? (p.slug ? `/products/${p.slug}` : "#");

  const getImg = (p: QuickProduct) => {
    const fromImages = p.images?.[0]?.src ?? p.images?.[0]?.url;
    const fromImage = p.image?.src ?? p.image?.url;
    return fromImages ?? fromImage ?? "";
  };

  const getAlt = (p: QuickProduct) =>
    p.images?.[0]?.alt ?? p.image?.alt ?? getLabel(p);

  const PriceNode = ({ p }: { p: QuickProduct }) => {
    if (!canSee) {
      if (rule === "loggedInOnly" && !isLoggedIn) {
        return (
          <p className="text-[11px] text-muted-foreground">
            Login to see pricing.
          </p>
        );
      }
      return (
        <p className="text-[11px] text-muted-foreground">
          Pricing available via quote.
        </p>
      );
    }

    const priceHtml = p.priceHtml ?? p.price_html;
    const regularPrice = p.regularPrice ?? p.regular_price ?? p.price;
    const salePrice = p.salePrice ?? p.sale_price;

    // priceHtml is a WooCommerce-style HTML string (can contain <del>/<ins>
    // for a struck-through original price) — it must be injected as HTML,
    // not rendered as JSX text, or the raw tags show up literally.
    const priceHtmlFormatted = displayPriceHtml(cleanPriceHtml(priceHtml));
    const regularFormatted = formatPrice(regularPrice);
    const saleFormatted = formatPrice(salePrice);

    const pricePrefix = priceRange ? "From " : "";

    return priceHtmlFormatted ? (
      <p className="text-xs font-semibold text-foreground">
        {pricePrefix}
        <span dangerouslySetInnerHTML={{ __html: priceHtmlFormatted }} />
      </p>
    ) : saleFormatted && regularFormatted ? (
      <div className="flex items-center gap-2 text-xs">
        <span className="line-through text-muted-foreground">
          {regularFormatted}
        </span>
        <span className="text-primary font-semibold">
          {pricePrefix}
          {saleFormatted}
        </span>
      </div>
    ) : regularFormatted ? (
      <p className="text-xs font-semibold text-foreground">
        {pricePrefix}
        {regularFormatted}
      </p>
    ) : null;
  };

  return (
    <div ref={rootRef} className="relative w-full">
      <form onSubmit={submit} className="w-full">
        <Input
          ref={inputRef}
          leftIcon={<Search className="h-4 w-4" />}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className="h-10 rounded-full border-transparent bg-muted pr-4 focus-visible:ring-1"
        />
      </form>

      {open ? (
        <div className="absolute left-0 right-0 mt-2 overflow-hidden border border-muted bg-background shadow-sm">
          {!q.trim() ? (
            history.length ? (
              <div className="max-h-80 overflow-auto p-2">
                <div className="flex items-center justify-between px-1 pb-2">
                  <span className="text-sm text-muted-foreground">
                    Your search history
                  </span>
                  <button
                    type="button"
                    onClick={clearHistory}
                    className="text-sm font-medium underline underline-offset-4 text-foreground hover:text-primary"
                  >
                    Clear
                  </button>
                </div>
                <ul>
                  {history.map((term) => (
                    <li key={term}>
                      <button
                        type="button"
                        onClick={() => applyHistoryTerm(term)}
                        className="flex w-full items-center gap-3 rounded px-2 py-2 text-left hover:bg-muted"
                      >
                        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="truncate text-sm font-medium text-foreground">
                          {term}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : categories.length ? (
              <div className="p-2">
                <p className="px-1 pb-2 text-sm text-muted-foreground">
                  Shop by category
                </p>
                <ul>
                  {categories.map((cat) => (
                    <li key={cat.href}>
                      <Link
                        href={cat.href}
                        onClick={() => {
                          setOpen(false);
                          onClose?.();
                        }}
                        className="flex w-full items-center gap-3 rounded px-2 py-2 text-left hover:bg-muted"
                      >
                        <LayoutGrid className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="truncate text-sm font-medium text-foreground">
                          {cat.name}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="p-3 text-sm text-muted-foreground">
                Type to search products.
              </p>
            )
          ) : loading ? (
            <div className="p-3 text-sm text-muted-foreground">Searching…</div>
          ) : results.length ? (
            <ul className="max-h-80 overflow-auto">
              {results.map((p) => {
                const href = getHref(p);
                const img = getImg(p);
                const label = getLabel(p);

                return (
                  <li key={p.id}>
                    <Link
                      href={href}
                      className="flex w-full items-center gap-3 px-3 py-2 hover:bg-muted"
                      onClick={() => {
                        setOpen(false);
                        onClose?.();
                      }}
                    >
                      {img ? (
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden border border-muted bg-muted">
                          <Image
                            src={img}
                            alt={getAlt(p)}
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        </div>
                      ) : (
                        <div className="h-10 w-10 shrink-0 border border-muted bg-muted" />
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">
                          {label}
                        </div>

                        <PriceNode p={p} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="p-3 text-sm text-muted-foreground">No results</div>
          )}

          <div className="border-t border-muted p-2">
            <Button
              variant="link"
              type="button"
              className="w-full text-sm underline underline-offset-4"
              onClick={viewAll}
            >
              View all results
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
