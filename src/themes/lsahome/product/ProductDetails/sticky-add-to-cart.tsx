"use client";

import { useEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AddToCartButton,
  type AddToCartButtonProps,
} from "@/features/cart/add-to-cart-button";
import { useAppSelector } from "@/store/hooks";
import {
  selectCompareItems,
  selectCompareTrayDismissed,
} from "@/store/compareSlice";
import { liftChatButton } from "../../layout/lift-chat-button";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { EASE } from "@/shared/animations/motion-tokens";

/** True once `ref` has scrolled up out of view — not while it's still
 *  below the fold, which on mobile is where the buy box starts. */
function useScrolledPast(ref: RefObject<HTMLElement | null>) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return past;
}

function useFooterInView() {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  return inView;
}

interface StickyAddToCartProps {
  /** The buy box's own cart row — the bar shows once it scrolls away. */
  anchorRef: RefObject<HTMLElement | null>;
  image: string | null;
  /** The chosen options, e.g. "King · White". */
  variantLabel: string;
  price: string | null;
  compareAtPrice: string | null;
  /** The same props the buy box's button gets, so both add the same
   *  variant and quantity and show the same sold-out state. */
  cartButton: AddToCartButtonProps;
}

/**
 * A quick add-to-cart that slides in once the shopper scrolls past the
 * buy box — the long mattress pages otherwise leave the cart button far
 * behind. A full-width bar on phones, a small floating card from md up.
 * It steps aside for the footer (so its links stay reachable) and for the
 * compare tray, which uses the same bottom edge.
 */
export function StickyAddToCart({
  anchorRef,
  image,
  variantLabel,
  price,
  compareAtPrice,
  cartButton,
}: StickyAddToCartProps) {
  const hydrated = useHydrated();
  const reduce = useReducedMotion();
  const scrolledPast = useScrolledPast(anchorRef);
  const footerInView = useFooterInView();

  const compareItems = useAppSelector(selectCompareItems);
  const compareDismissed = useAppSelector(selectCompareTrayDismissed);
  const compareTrayOpen = compareItems.length > 0 && !compareDismissed;

  const show = scrolledPast && !footerInView && !compareTrayOpen;

  // Portalled to <body>: `fixed` inside a transformed ancestor would pin
  // to that ancestor instead of the viewport.
  if (!hydrated) return null;

  return createPortal(
    <AnimatePresence>
      {show ? (
        <motion.div
          ref={liftChatButton}
          role="region"
          aria-label="Add to cart"
          // Phones: a full-width bar along the bottom edge. From md up:
          // a compact card floating bottom-right, so it doesn't span a
          // wide screen for one button.
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur pb-[env(safe-area-inset-bottom)] md:inset-x-auto md:bottom-6 md:right-6 md:w-90 md:rounded-md md:border md:pb-0 md:shadow-lg"
          initial={reduce ? { opacity: 0 } : { y: "100%", opacity: 0 }}
          animate={reduce ? { opacity: 1 } : { y: 0, opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { y: "100%", opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE.out }}
        >
          <div className="mx-auto flex w-[95%] max-w-352 items-center gap-3 py-3 md:w-full md:max-w-none md:px-4 md:py-3.5">
            {image ? (
              <div className="relative size-12 shrink-0 overflow-hidden rounded-xs bg-muted md:size-14">
                <Image
                  src={image}
                  alt=""
                  width={56}
                  height={56}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {cartButton.name}
              </p>
              {/* One line on phones; in the card, options and price each
                  get their own line. */}
              <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground md:mt-0.5 md:flex-col md:items-start md:gap-0.5">
                {variantLabel ? (
                  <span className="max-w-full truncate">{variantLabel}</span>
                ) : null}
                {price ? (
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="font-semibold text-foreground">
                      {price}
                    </span>
                    {compareAtPrice ? (
                      <span className="hidden line-through sm:inline">
                        {compareAtPrice}
                      </span>
                    ) : null}
                  </span>
                ) : null}
              </div>
            </div>

            <AddToCartButton
              {...cartButton}
              size="default"
              className="h-10! shrink-0 rounded-xs! bg-primary px-5 text-primary-foreground hover:bg-primary/90 disabled:opacity-100 disabled:bg-muted disabled:text-muted-foreground sm:px-8 md:h-9! md:px-4"
            />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
