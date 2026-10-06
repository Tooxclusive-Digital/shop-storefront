"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import type { TopCategoriesSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { StorefrontCategory } from "@/features/Collections/actions/get-collections";
import { CATEGORY_IMAGE_PLACEHOLDER } from "@/shared/constants/images";

type UiCategory = {
  href: string;
  src: string;
  name: string;
  imageAlt?: string | null;
};

const FALLBACK_IMAGE = CATEGORY_IMAGE_PLACEHOLDER;

/**
 * Venam shows at most six categories. With no arrows and no scrolling,
 * every tile has to fit on screen to be reachable at all — six sits in a
 * single row on a laptop and wraps to a tidy 3x2 on a phone. A store with
 * more than six is better served by modave's slider, which keeps its
 * arrows for exactly that reason.
 */
const MAX_CATEGORIES = 6;

/**
 * Venam's "Shop by Category" — circular tiles, centred, no carousel.
 *
 * Deliberately different from modave's square scrolling cards: there are
 * no prev/next arrows and no rotation state, so the row is a plain
 * centred flex that wraps. That suits a store with a handful of
 * categories (the common case) and keeps the block calm; a merchant with
 * a very long list is better served by modave's slider, which is why
 * that version stays as it is.
 *
 * The name sits below the circle rather than over the image — an overlay
 * needs a scrim to stay readable, and a scrim on a circle reads as a
 * dark ring.
 */
export default function TopCategoriesClient({
  config,
  categories,
}: {
  config: TopCategoriesSectionV1;
  categories: StorefrontCategory[];
}) {
  const items = useMemo<UiCategory[]>(
    () =>
      categories.slice(0, MAX_CATEGORIES).map((c) => ({
        href: `/collections/${c.slug}`,
        src: c.imageUrl || FALLBACK_IMAGE,
        name: c.name, // text shown in UI
        imageAlt: c.imageAltText, // ONLY for <img alt="">
      })),
    [categories],
  );

  if (!items.length) return null;

  return (
    <section className="w-full py-10">
      <div className="mx-auto w-[95%] max-w-[88rem]">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-semibold">
            {config.title ?? "Shop by Category"}
          </h2>
          {config.subtitle ? (
            <p className="mt-1 text-sm text-muted-foreground">
              {config.subtitle}
            </p>
          ) : null}
        </div>

        {/* Wraps rather than scrolls — with no arrows, off-screen items
            would have no affordance at all on a pointer device. Capped at
            six, this is one row on a laptop and 3x2 on a phone: on a phone
            each item takes a third of the row and the circle fills it
            (fixed 144px circles only fitted two across, three rows deep).
            Rows stay centred, so five shows as three and two. */}
        <ul className="flex flex-wrap items-start justify-center gap-x-4 gap-y-6 sm:gap-x-10 sm:gap-y-8">
          {items.map((cat, idx) => (
            <li
              key={`${cat.href}-${idx}`}
              className="w-[calc((100%-2rem)/3)] sm:w-auto"
            >
              <Link href={cat.href} className="group block text-center">
                <div className="relative mx-auto aspect-square w-full max-w-28 overflow-hidden rounded-full bg-muted sm:h-40 sm:w-40 sm:max-w-none lg:h-44 lg:w-44">
                  <Image
                    src={cat.src}
                    alt={cat.imageAlt ?? ""}
                    fill
                    sizes="(max-width: 640px) 112px, (max-width: 1024px) 160px, 176px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    priority={idx === 0}
                  />
                </div>

                {cat.name ? (
                  <p className="mt-2 line-clamp-2 text-xs font-medium capitalize text-foreground transition-colors group-hover:text-primary sm:mx-auto sm:mt-3 sm:max-w-44 sm:text-sm">
                    {cat.name}
                  </p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
