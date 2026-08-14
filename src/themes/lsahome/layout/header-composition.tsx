"use client";

import type { StorefrontConfigV1 } from "@/config/types/types";
import { SiteHeader } from "./site-header";

type Props = { config: StorefrontConfigV1 };

/**
 * lsahome's header: an optional top promo strip (first slide only — no
 * carousel this pass) above the main nav row. Both rows fixed to the top,
 * matching the reference's stacked-bar layout.
 */
export function HeaderComposition({ config }: Props) {
  const topBar = config?.header?.topBar;
  const firstSlide = topBar?.slides?.[0];
  const showTopBar = !!(topBar?.enabled && firstSlide);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-background border-b">
        {showTopBar ? (
          <div className="bg-primary text-primary-foreground text-center text-xs md:text-sm py-2">
            {firstSlide.text}
          </div>
        ) : null}

        <SiteHeader config={config} showTopBar={showTopBar} />
      </header>

      {/* Header is fixed (out of document flow) — this spacer reserves
          the same height in normal flow so page content isn't hidden
          underneath it. Height must track the header's actual rendered
          height: topBar row (~36px, only when shown) + main nav row
          (h-16/64px mobile, h-20/80px md+). */}
      <div
        aria-hidden
        className={
          showTopBar
            ? "h-[100px] md:h-[116px]"
            : "h-16 md:h-20"
        }
      />
    </>
  );
}
