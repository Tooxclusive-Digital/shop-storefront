"use client";

import { useEffect, useRef, useState } from "react";
import {
  AddToCartButton,
  type AddToCartButtonProps,
} from "@/features/cart/add-to-cart-button";
import { useAppSelector } from "@/store/hooks";
import {
  selectCompareItems,
  selectCompareTrayDismissed,
} from "@/store/compareSlice";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { cn } from "@/lib/utils";
import { button } from "../../home/bed/styles";
import { liftChatButton } from "../../layout/lift-chat-button";

/** The one line of the compare bar, which comes down when this goes. */
const COMPARE_LINE = 46;

/**
 * On phones and tablets, the price and the button at the bottom of the
 * screen for as long as the button's own row is out of sight: before the
 * page gets to it, and again once it has gone by. The two are never there
 * together.
 *
 * It must be the last child of the page: it holds from the first photo to
 * the end of that, and never covers the footer.
 */
export function BuyBar({
  row,
  price,
  summary,
  cartButton,
}: {
  /** The quantity, the button and the heart, where they sit in the page. */
  row: React.RefObject<HTMLDivElement | null>;
  price: string | null;
  /** What is picked: "King". */
  summary?: string;
  cartButton: AddToCartButtonProps;
}) {
  const { canSee } = useCanSeePrice();
  const shell = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<"below" | "here" | "past">("below");
  const [ended, setEnded] = useState(false);
  const compared = useAppSelector(selectCompareItems).length;
  const putAway = useAppSelector(selectCompareTrayDismissed);
  const comparing = compared > 0 && !putAway;

  useEffect(() => {
    const bar = shell.current?.firstElementChild;
    if (!row.current || !bar) return;
    // Coming up from below, the two buttons are level once the row is as
    // far off the bottom of the screen as the bar's own button is. With the
    // compare bar about to come down, it has to be clear of that as well.
    const under =
      (parseFloat(getComputedStyle(bar).paddingBottom) || 0) +
      (comparing ? COMPARE_LINE : 0);
    // At the top, it goes out of sight behind the header.
    const header = document.querySelector("header")?.offsetHeight ?? 0;
    const watch = new IntersectionObserver(
      ([entry]) => {
        const leaving = entry.boundingClientRect.top < header;
        if (leaving) setPlace(entry.isIntersecting ? "here" : "past");
        else setPlace(entry.intersectionRatio < 0.98 ? "below" : "here");
      },
      { rootMargin: `-${header}px 0px -${under}px 0px`, threshold: [0, 0.98] },
    );
    watch.observe(row.current);
    return () => watch.disconnect();
  }, [row, comparing]);

  // Whether the page it belongs to has ended, and taken the bar with it.
  useEffect(() => {
    if (!end.current) return;
    const watch = new IntersectionObserver(
      ([entry]) => setEnded(entry.isIntersecting),
      { rootMargin: "100000px 0px 0px 0px" },
    );
    watch.observe(end.current);
    return () => watch.disconnect();
  }, []);

  const shown = place !== "here";
  const holding = shown && !ended;

  return (
    <>
      {/* It keeps its room while out of sight, so at the end of the page it
          comes after the last words there and not over them. */}
      <div
        ref={shell}
        className={cn("sticky bottom-0 z-40 lg:hidden", !shown && "invisible")}
      >
        <div
          ref={holding ? liftChatButton : undefined}
          className={cn(
            "flex items-center gap-4 border-t border-border bg-background px-5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-foreground md:px-8",
            place === "past" &&
              "motion-safe:animate-in motion-safe:slide-in-from-bottom motion-safe:duration-200",
          )}
        >
          {/* What the compare bar stands on. */}
          {holding ? (
            <style>{`@media (max-width: 63.99rem) { :root { --buy-bar: calc(3.6875rem + max(0.625rem, env(safe-area-inset-bottom))); --compare-safe: 0px; } }`}</style>
          ) : null}
          <div className="min-w-0 leading-[1.3]">
            {canSee ? (
              <p className="truncate text-base font-bold">
                {price ?? "Price unavailable"}
              </p>
            ) : null}
            {summary ? (
              <p className="truncate text-sm text-muted-foreground">{summary}</p>
            ) : null}
          </div>
          <AddToCartButton
            {...cartButton}
            size="lg"
            className={cn(
              button,
              "ml-auto h-12! min-h-12! w-[54%] shrink-0 px-4! text-base! disabled:bg-foreground/10! disabled:text-muted-foreground! disabled:opacity-100!",
            )}
          />
        </div>
      </div>
      <div ref={end} aria-hidden />
    </>
  );
}
