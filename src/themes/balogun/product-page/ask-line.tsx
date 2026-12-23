"use client";

import { MessageCircle } from "lucide-react";
import { AskShop, useAskShop } from "../../adire/product-page/ask-shop";
import { textLink } from "../lib/styles";

/** A way to ask about this product, where the shop can be asked. */
export function AskLine({
  slug,
  name,
  off,
}: {
  slug: string;
  name: string;
  /** The shop has turned it off. */
  off?: boolean;
}) {
  const ask = useAskShop();
  if (!ask || off) return null;
  return (
    <p className="mt-3.5 flex items-center gap-2.5">
      <MessageCircle
        className="size-5 shrink-0 text-(color:--brand-ink) dark:text-foreground"
        strokeWidth={1.7}
        aria-hidden
      />
      <AskShop
        slug={slug}
        name={name}
        message={`Hi, I have a question about the ${name}.`}
        className={`${textLink} inline-flex min-h-11 items-center lg:min-h-0`}
      >
        Ask the shop about this
      </AskShop>
    </p>
  );
}
