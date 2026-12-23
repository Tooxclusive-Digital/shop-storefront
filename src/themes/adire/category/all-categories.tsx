"use client";

import Image from "next/image";
import Link from "next/link";
import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";
import type { CollectionsGridProps } from "@/features/Collections/ui/collections-grid.client";
import { categoryHref, mainCategories } from "../lib/categories";
import { isSaleName } from "../lib/names";
import { container, saleText, textLink } from "../lib/styles";
import { CategoryHead } from "./category-head";

const has = (c: StorefrontCategory) => c.productCount !== 0;

/**
 * Every category in the shop: the main ones as photos, with those inside
 * each written under it. One without a photo is written out in a list of
 * its own instead of standing as an empty box.
 */
export function AllCategories({ categories }: CollectionsGridProps) {
  const main = mainCategories(categories).filter(has);
  const pictured = main.filter((c) => c.imageUrl);
  const plain = main.filter((c) => !c.imageUrl);
  const inside = (c: StorefrontCategory) =>
    categories.filter((x) => x.parentId === c.id && has(x));

  const Inside = ({ of }: { of: StorefrontCategory }) => {
    const list = inside(of);
    return list.length ? (
      <ul className="mt-1 flex flex-wrap gap-x-4 text-muted-foreground">
        {list.map((c) => (
          <li key={c.id}>
            <Link
              href={categoryHref(c)}
              className="inline-block py-1 underline-offset-4 hover:text-foreground hover:underline touch:py-2"
            >
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    ) : null;
  };

  return (
    <div className="bg-background pb-16 text-[16px] text-foreground lg:pb-28 lg:text-[17px]">
      <CategoryHead name="Categories" count={0} />
      <div className={container}>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
          {pictured.map((c) => (
            <li key={c.id}>
              <Link
                href={categoryHref(c)}
                className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
              >
                <span className="relative block aspect-4/5 overflow-hidden bg-secondary">
                  <Image
                    src={c.imageUrl!}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover"
                  />
                </span>
                <span
                  className={`mt-3 block font-heading text-[20px] leading-tight underline-offset-4 group-hover:underline lg:text-[24px] ${
                    isSaleName(c.name) ? saleText : ""
                  }`}
                >
                  {c.name}
                </span>
              </Link>
              <Inside of={c} />
            </li>
          ))}
        </ul>
        {plain.length ? (
          <ul
            className={`grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-4 ${
              pictured.length ? "mt-12 border-t border-border pt-8" : ""
            }`}
          >
            {plain.map((c) => (
              <li key={c.id}>
                <Link
                  href={categoryHref(c)}
                  className="font-heading text-[20px] underline-offset-4 hover:underline lg:text-[24px]"
                >
                  {c.name}
                </Link>
                <Inside of={c} />
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-12 lg:mt-16">
          <Link href="/shop" className={textLink}>
            See all products together
          </Link>
        </p>
      </div>
    </div>
  );
}
