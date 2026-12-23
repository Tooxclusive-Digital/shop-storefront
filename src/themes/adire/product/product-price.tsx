"use client";

import Link from "next/link";
import {
  useDisplayPriceDisplay,
  useDisplayPriceHtml,
} from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { cleanPriceHtml } from "@/shared/utils/cleanPriceHtml";
import { saleText, textLink } from "../lib/styles";

export type PriceFields = {
  regularPrice?: string | null;
  salePrice?: string | null;
  onSale?: boolean;
  priceHtml?: string | null;
};

/** ₦35,000 rather than ₦35,000.00, unless some amount has real kobo. */
export function wholeAmounts(text: string) {
  const decimals = text.match(/[.,]\d{2}(?!\d)/g) ?? [];
  return decimals.every((d) => d.endsWith("00"))
    ? text.replace(/[.,]00(?!\d)/g, "")
    : text;
}

/**
 * A product's price as the shop shows it: the sale price first, then what
 * it was. Follows the shop's rules on who sees prices.
 */
export function ProductPrice({
  regularPrice,
  salePrice,
  onSale,
  priceHtml,
  from,
}: PriceFields & {
  /** The lowest of several, where what is picked could still cost more. */
  from?: boolean;
}) {
  const format = useDisplayPriceDisplay();
  const toDisplayHtml = useDisplayPriceHtml();
  const { canSee, rule, isLoggedIn, priceRange } = useCanSeePrice();

  if (!canSee) {
    return rule === "loggedInOnly" && !isLoggedIn ? (
      <Link href="/login" className={`${textLink} text-muted-foreground`}>
        Sign in to see prices
      </Link>
    ) : (
      <span className="text-muted-foreground">Price on request</span>
    );
  }

  const prefix = priceRange || from ? "From " : "";
  const regular = format(regularPrice);
  const sale = onSale ? format(salePrice) : null;

  if (sale && regular && sale !== regular) {
    return (
      <>
        <span className={`font-medium ${saleText}`}>
          {prefix}
          {wholeAmounts(sale)}
        </span>{" "}
        <s className="text-muted-foreground">
          <span className="sr-only">was </span>
          {wholeAmounts(regular)}
        </s>
      </>
    );
  }

  const plain = regular ?? sale;
  if (plain) {
    return (
      <span>
        {prefix}
        {wholeAmounts(plain)}
      </span>
    );
  }

  // Older feeds only send the price as HTML.
  const html = toDisplayHtml(cleanPriceHtml(priceHtml));
  return html ? (
    <span
      className="[&_del]:text-muted-foreground [&_ins]:no-underline"
      dangerouslySetInnerHTML={{ __html: wholeAmounts(html) }}
    />
  ) : null;
}
