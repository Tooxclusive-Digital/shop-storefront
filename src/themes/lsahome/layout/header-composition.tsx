"use client";

import Link from "next/link";
import { Truck, MapPin } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { SiteHeader } from "./site-header";

type Props = { config: StorefrontConfigV1 };

/**
 * lsahome's header: an optional top promo strip (first slide only — no
 * carousel this pass) above the main nav row. The strip renders in normal
 * document flow and scrolls away with the page; only the nav row below it
 * is sticky.
 */
export function HeaderComposition({ config }: Props) {
  const topBar = config?.header?.topBar;
  const firstSlide = topBar?.slides?.[0];
  const showTopBar = !!(topBar?.enabled && firstSlide);

  return (
    <>
      {showTopBar ? (
        <div className="bg-primary text-primary-foreground text-xs md:text-sm py-3.5">
          <div className="mx-auto flex w-[95%] max-w-352 items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-center gap-2 lg:col-start-2 lg:justify-self-center">
              <Truck className="h-4 w-4 shrink-0 " aria-hidden />
              {firstSlide.text}
            </div>

            <Link
              href="/pages/our-stores"
              className="flex items-center gap-1.5 font-medium hover:underline lg:col-start-3 lg:justify-self-end text-base"
            >
              <MapPin className="h-4 w-4" />
              Our Stores
            </Link>
          </div>
        </div>
      ) : null}

      <header className="sticky top-0 z-40 bg-background border-b">
        <SiteHeader config={config} />
      </header>
    </>
  );
}
