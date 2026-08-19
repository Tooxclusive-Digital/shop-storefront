"use client";

import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  clearCompare,
  dismissCompareTray,
  removeCompare,
  selectCompareItems,
  selectCompareTrayDismissed,
  MAX_COMPARE_ITEMS,
} from "@/store/compareSlice";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { EASE } from "@/shared/animations/motion-tokens";
import { Button } from "@/shared/ui/button";

/**
 * Sticky tray listing everything queued for comparison. Rendered once in
 * the site chrome rather than per-page, so adding a product from any
 * grid slides the same tray up.
 */
export function CompareTray() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCompareItems);
  const dismissed = useAppSelector(selectCompareTrayDismissed);
  const reduce = useReducedMotion();
  // The tray's contents come from localStorage, so it must stay absent
  // for the server's render and the first client pass; AnimatePresence
  // then slides it in as a genuine enter rather than a hydration jump.
  const hydrated = useHydrated();

  const slots = Array.from({ length: MAX_COMPARE_ITEMS });

  return (
    <AnimatePresence>
      {hydrated && items.length > 0 && !dismissed ? (
        <motion.aside
          // A dialog would trap focus and demand dismissal; this is a
          // passive status surface the shopper can ignore while browsing.
          aria-label="Compare products"
          className="fixed inset-x-0 bottom-0 z-50 border-t bg-background/95 backdrop-blur"
          initial={reduce ? { opacity: 0 } : { y: "100%" }}
          animate={reduce ? { opacity: 1 } : { y: 0 }}
          exit={reduce ? { opacity: 0 } : { y: "100%" }}
          transition={{ duration: 0.45, ease: EASE.out }}
        >
          <div className="mx-auto flex w-[95%] max-w-352 flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between md:gap-8">
            <div className="flex items-center justify-between gap-4 md:flex-col md:items-start md:justify-start md:gap-3">
              <h2 className="font-heading text-lg font-semibold md:text-xl">
                Compare Products
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => dispatch(dismissCompareTray())}
                className="border-border bg-background text-foreground transition-colors duration-300 hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                Close
              </Button>
            </div>

            <ul className="no-scrollbar flex flex-1 items-center gap-3 overflow-x-auto px-2 py-2 md:justify-center">
              {slots.map((_, idx) => {
                const item = items[idx];

                if (!item) {
                  // Empty slots are shown so the tray keeps a stable width
                  // and the shopper can see how many more will fit.
                  return (
                    <li
                      key={`empty-${idx}`}
                      aria-hidden
                      className="hidden h-20 w-16 shrink-0 rounded border border-dashed border-muted-foreground/25 md:block"
                    />
                  );
                }

                return (
                  <li key={item.id} className="relative shrink-0">
                    <Link
                      href={item.slug ? `/products/${item.slug}` : "#"}
                      className="block h-20 w-16 overflow-hidden rounded bg-muted"
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          width={64}
                          height={80}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          removeCompare({ id: item.id, slug: item.slug }),
                        )
                      }
                      aria-label={`Remove ${item.name} from compare`}
                      className="absolute -right-1 -top-1 z-10 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-foreground text-background shadow transition-transform duration-200 hover:scale-110"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => dispatch(clearCompare())}
                className="border-border bg-background text-foreground transition-colors duration-300 hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                Clear all
              </Button>
              <Link href="/compare">
                {/* Dismiss on the way out: the shopper has acted on the
                    tray, so it should not slide back up when they return
                    to a product page with the same items still queued.
                    Adding another product un-dismisses it again. */}
                <Button onClick={() => dispatch(dismissCompareTray())}>
                  Compare
                </Button>
              </Link>
            </div>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
