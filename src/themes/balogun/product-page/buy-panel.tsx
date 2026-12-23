"use client";

import Link from "next/link";
import type { ProductNoteV1 } from "@/config/types/pages/Product/product-page.types";
import { useStaysInView } from "../../adire/product-page/buy-column";
import { NOTE_ICONS } from "../layout/footer/services";
import { container } from "../lib/styles";

/** Below the header, on a laptop. */
const UNDER_HEADER = 100;

/** Everything needed to buy, on a pale panel that stays beside the page. */
export function BuyPanel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const column = useStaysInView(UNDER_HEADER);
  return (
    <aside
      ref={column}
      aria-label="Buy"
      className={`min-w-0 pt-3.5 lg:sticky lg:rounded-[calc(var(--radius)*1.8)] lg:bg-secondary lg:p-6 lg:text-secondary-foreground xl:px-[26px] xl:pt-[26px] xl:pb-7 ${className}`}
    >
      {children}
    </aside>
  );
}

/** Delivery, pickup and returns, in the shop's own words. */
export function BuyNotes({ notes }: { notes: ProductNoteV1[] }) {
  if (!notes.length) return null;
  return (
    <ul className="mt-4 grid gap-4 max-lg:rounded-[calc(var(--radius)*1.4)] max-lg:bg-secondary max-lg:p-[18px] max-lg:text-secondary-foreground lg:mt-6 lg:border-t lg:border-foreground/25 lg:pt-6">
      {notes.map((note, i) => {
        const Icon = NOTE_ICONS[note.icon ?? "info"] ?? NOTE_ICONS.info;
        const words = (
          <span className="min-w-0">
            {note.title?.trim() ? (
              <span className="block font-semibold">{note.title}</span>
            ) : null}
            {note.text?.trim() ? (
              <span className="block text-muted-foreground">{note.text}</span>
            ) : null}
          </span>
        );
        return (
          <li
            key={`${note.title}-${i}`}
            className="grid grid-cols-[24px_minmax(0,1fr)] gap-3"
          >
            <Icon
              className="mt-px size-[22px] text-(color:--brand-ink) dark:text-foreground"
              strokeWidth={1.7}
              aria-hidden
            />
            {note.href?.trim() ? (
              <Link
                href={note.href}
                className="underline-offset-4 hover:underline"
              >
                {words}
              </Link>
            ) : (
              words
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * On a phone, how many and the button stay at the bottom of the screen for
 * the whole page. It must be the last child of what it belongs to.
 */
export function BuyBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 z-30 border-t border-border bg-background pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      {/* Keeps the shop's chat button above the bar. */}
      <style>{`@media (max-width: 63.99rem) { :root { --sf-chat-fab-bottom: 5.5rem; } }`}</style>
      <div className={`${container} flex gap-2.5`}>{children}</div>
    </div>
  );
}
