"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  dismissCompareTray,
  openCompareKind,
  removeCompare,
  selectCompareItems,
  selectCompareOpenKind,
  selectCompareTrayDismissed,
} from "@/store/compareSlice";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { EASE } from "@/shared/animations/motion-tokens";
import { cn } from "@/lib/utils";
import { liftChatButton } from "../../layout/lift-chat-button";
import { manyOf, oneOf, shortName } from "../facts/kind";

/**
 * What the shopper has put aside to compare, along the bottom of every
 * page while they carry on looking. Each kind keeps its own list, so
 * ticking a towel turns to the towels and the baskets wait behind it.
 */
export function CompareTray() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCompareItems);
  const openKind = useAppSelector(selectCompareOpenKind);
  const dismissed = useAppSelector(selectCompareTrayDismissed);
  const reduce = useReducedMotion();
  // The list comes from localStorage, so the bar stays away for the
  // server's render and the first client pass, then slides in.
  const hydrated = useHydrated();
  // Below lg a product's own price and button have the bottom of the
  // screen, so this stands on them, one line of it.
  const slim = usePathname().startsWith("/products/");

  const kinds = [...new Map(items.map((i) => [i.kind.id, i.kind])).values()];
  const kind = kinds.find((k) => k.id === openKind) ?? kinds[0];
  const here = items.filter((i) => i.kind.id === kind?.id);

  return (
    <AnimatePresence>
      {hydrated && kind && !dismissed ? (
        <motion.aside
          ref={liftChatButton}
          // Not a dialog: it can be ignored while browsing.
          aria-label="Compare"
          className={cn(
            "fixed inset-x-0 bottom-(--buy-bar,0px) z-50 bg-primary text-primary-foreground",
            slim
              ? "lg:pb-[env(safe-area-inset-bottom)]"
              : "pb-[env(safe-area-inset-bottom)]",
          )}
          initial={reduce ? { opacity: 0 } : { y: "100%" }}
          animate={reduce ? { opacity: 1 } : { y: 0 }}
          exit={reduce ? { opacity: 0 } : { y: "100%" }}
          transition={{ duration: 0.45, ease: EASE.out }}
        >
          <div className="mx-auto w-[92%] max-w-400">
            <div className={cn("flex items-center border-b border-white/20", slim && "max-lg:border-b-0")}>
              <div
                role="group"
                aria-label="What you’re comparing"
                className="no-scrollbar flex min-w-0 flex-1 gap-x-6 overflow-x-auto"
              >
                {kinds.map((k) => {
                  const n = items.filter((i) => i.kind.id === k.id).length;
                  const on = k.id === kind.id;
                  return (
                    <button
                      key={k.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => dispatch(openCompareKind(k.id))}
                      className={cn(
                        "min-h-11.5 cursor-pointer border-b-[2.5px] border-transparent text-[15px] font-semibold whitespace-nowrap text-white/75 hover:text-white",
                        on && "border-[#D0AE9C] text-white",
                      )}
                    >
                      {n} {n === 1 ? oneOf(k) : manyOf(k)}
                    </button>
                  );
                })}
              </div>
              {slim && here.length > 1 ? (
                <Link
                  href="/compare"
                  onClick={() => dispatch(dismissCompareTray())}
                  className="inline-flex min-h-11.5 shrink-0 items-center pl-5 text-[15px] font-semibold underline underline-offset-4 lg:hidden"
                >
                  Compare
                </Link>
              ) : null}
              <button
                type="button"
                onClick={() => dispatch(dismissCompareTray())}
                className="min-h-11.5 shrink-0 cursor-pointer pl-5 text-[15px] font-semibold underline-offset-4 hover:underline"
              >
                Close
              </button>
            </div>

            <div
              className={cn(
                "flex flex-wrap items-center gap-2.5 pt-3 pb-3.5 md:min-h-23 md:flex-nowrap md:gap-3.5 md:py-3.5",
                slim && "max-lg:hidden",
              )}
            >
              <ul className="no-scrollbar flex w-full min-w-0 gap-2 overflow-x-auto md:flex-1 md:gap-2.5">
                {here.map((item) => (
                  <li
                    key={item.slug}
                    className="flex h-13 shrink-0 items-center gap-2 rounded-[3px] bg-white/10 text-sm font-semibold whitespace-nowrap md:h-15.5 md:gap-3 md:text-[15px]"
                  >
                    <span className="grid h-full w-11 shrink-0 place-items-center overflow-hidden rounded-l-[3px] bg-[#F6F3F1] md:w-14.5">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt=""
                          width={58}
                          height={62}
                          className="h-full w-full object-cover mix-blend-multiply"
                        />
                      ) : null}
                    </span>
                    <Link
                      href={`/products/${item.slug}`}
                      title={item.name}
                      className="max-w-44 truncate underline-offset-4 hover:underline"
                    >
                      {shortName(item.name, item.kind)}
                    </Link>
                    <button
                      type="button"
                      onClick={() => dispatch(removeCompare({ slug: item.slug }))}
                      aria-label={`Take out the ${item.name}`}
                      className="-ml-1 grid size-11 cursor-pointer place-items-center"
                    >
                      <X className="size-4.5" />
                    </button>
                  </li>
                ))}
              </ul>
              {here.length > 1 ? (
                <Link
                  href="/compare"
                  // Put away on the way there: it has done its job, and
                  // the next product ticked brings it back.
                  onClick={() => dispatch(dismissCompareTray())}
                  className="inline-flex min-h-14 w-full items-center justify-center rounded-xs bg-[#F6F3F1] px-7 font-semibold whitespace-nowrap text-foreground hover:bg-white md:w-auto md:min-w-42.5"
                >
                  Compare {here.length} {manyOf(kind)}
                </Link>
              ) : (
                <Link
                  href={kind.href}
                  className="inline-flex min-h-14 w-full items-center justify-center rounded-xs bg-white/15 px-7 font-semibold whitespace-nowrap hover:bg-white/25 md:w-auto md:min-w-42.5"
                >
                  Pick another {oneOf(kind)}
                </Link>
              )}
            </div>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
