"use client";

import Link from "next/link";
import {
  CreditCard,
  Gift,
  Info,
  MessageCircle,
  RotateCcw,
  Store,
  Truck,
  type LucideIcon,
} from "lucide-react";
import type {
  ProductNoteIcon,
  ProductNoteV1,
  ProductPageExtrasV1,
} from "@/config/types/pages/Product/product-page.types";
import { hasPolicyContent } from "@/features/policies/lib/has-policy-content";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { textLink } from "../lib/styles";
import { AskShop, useAskShop } from "./ask-shop";

const ICONS: Record<ProductNoteIcon, LucideIcon> = {
  delivery: Truck,
  pickup: Store,
  returns: RotateCcw,
  payment: CreditCard,
  gift: Gift,
  info: Info,
};

const row =
  "grid grid-cols-[24px_1fr] gap-x-3.5 border-b border-border py-3.5 text-[16px] leading-[1.45] lg:text-[17px]";

/** The merchant's own lines, without the empty ones. */
export const savedNotes = (extras?: ProductPageExtrasV1) =>
  (extras?.notes ?? []).filter((n) => n?.title?.trim() || n?.text?.trim());

function Line({ note }: { note: ProductNoteV1 }) {
  const Icon = ICONS[note.icon ?? "info"] ?? Info;
  const words = (
    <span>
      {note.title?.trim() ? (
        <span className="block font-medium">{note.title}</span>
      ) : null}
      {note.text?.trim() ? (
        <span className="block text-muted-foreground">{note.text}</span>
      ) : null}
    </span>
  );
  return (
    <li className={row}>
      <Icon className="mt-0.5 size-[22px]" strokeWidth={1.4} aria-hidden />
      {note.href?.trim() ? (
        <Link href={note.href} className="underline-offset-4 hover:underline">
          {words}
        </Link>
      ) : (
        words
      )}
    </li>
  );
}

/**
 * The merchant's lines, and one to the returns policy for a shop that has
 * written one without setting anything here.
 */
export function productNotes(config: StorefrontConfigV1): ProductNoteV1[] {
  const notes = savedNotes(config.ui?.product?.page);
  if (
    notes.some((n) => n.icon === "returns") ||
    !hasPolicyContent("refund", config)
  )
    return notes;
  return [
    ...notes,
    {
      icon: "returns",
      title: "Returns and refunds",
      text: "Read how they work",
      href: "/policies/refund-policy",
    },
  ];
}

/**
 * What a shopper wants to know before buying: delivery, pickup and
 * returns, in the shop's own words, and a way to ask.
 */
export function Notes({
  config,
  product,
}: {
  config: StorefrontConfigV1;
  product: { slug: string; name: string };
}) {
  const extras = config.ui?.product?.page;
  const ask = useAskShop();
  const notes = productNotes(config);
  const asks = extras?.askShop !== false && !!ask;
  if (!notes.length && !asks) return null;

  return (
    <ul className="border-t border-border">
      {notes.map((n, i) => (
        <Line key={`${n.title}-${i}`} note={n} />
      ))}
      {asks ? (
        <li className={row}>
          <MessageCircle
            className="mt-0.5 size-[22px]"
            strokeWidth={1.4}
            aria-hidden
          />
          <span>
            Have a question?{" "}
            <AskShop
              slug={product.slug}
              name={product.name}
              message={`Hi, I have a question about the ${product.name}.`}
              className={textLink}
            >
              {ask.via === "chat" ? "Ask us here" : "Ask the shop on WhatsApp"}
            </AskShop>
          </span>
        </li>
      ) : null}
    </ul>
  );
}
