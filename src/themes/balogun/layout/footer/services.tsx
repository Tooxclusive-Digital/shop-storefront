"use client";

import Link from "next/link";
import {
  CreditCard,
  Gift,
  Info,
  RotateCcw,
  Store,
  Truck,
  type LucideIcon,
} from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import type {
  ProductNoteIcon,
  ProductNoteV1,
} from "@/config/types/pages/Product/product-page.types";
import { savedNotes } from "../../../adire/product-page/notes";
import { container } from "../../lib/styles";

export const NOTE_ICONS: Record<ProductNoteIcon, LucideIcon> = {
  delivery: Truck,
  pickup: Store,
  returns: RotateCcw,
  payment: CreditCard,
  gift: Gift,
  info: Info,
};

function Service({ note }: { note: ProductNoteV1 }) {
  const Icon = NOTE_ICONS[note.icon ?? "info"] ?? Info;
  const words = (
    <span className="min-w-0">
      {note.title?.trim() ? (
        <span className="block text-[16px] font-bold">{note.title}</span>
      ) : null}
      {note.text?.trim() ? (
        <span className="block text-muted-foreground">{note.text}</span>
      ) : null}
    </span>
  );
  return (
    <li className="grid grid-cols-[30px_1fr] gap-3">
      <Icon
        className="mt-0.5 size-[25px] text-(color:--brand-ink) dark:text-foreground"
        strokeWidth={1.7}
        aria-hidden
      />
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
 * What the shop does for its shoppers, above the footer: delivery, pickup,
 * how to pay. The merchant's own lines, the ones product pages show too.
 */
export function Services({ config }: { config: StorefrontConfigV1 }) {
  const notes = savedNotes(config.ui?.product?.page).slice(0, 4);
  if (!notes.length) return null;
  return (
    <section
      aria-label="How we help"
      className="bg-secondary text-[15px] text-secondary-foreground"
    >
      <ul
        className={`${container} grid gap-x-8 gap-y-4 py-7 sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:py-8`}
      >
        {notes.map((note, i) => (
          <Service key={`${note.title}-${i}`} note={note} />
        ))}
      </ul>
    </section>
  );
}
