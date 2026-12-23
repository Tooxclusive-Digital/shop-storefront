"use client";

import Link from "next/link";
import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";
import type { CollectionsGridProps } from "@/features/Collections/ui/collections-grid.client";
import { categoryHref, mainCategories } from "../../adire/lib/categories";
import { Tile } from "../home/tile";
import { saleLast } from "../layout/header/menu";
import {
  bandCorners,
  container,
  heading,
  outlineButton,
  textLink,
} from "../lib/styles";

const has = (c: StorefrontCategory) => c.productCount !== 0;

const count = (n?: number) =>
  n ? `${n} ${n === 1 ? "product" : "products"}` : undefined;

/**
 * Every category in the shop: the main ones as tiles, with those inside
 * each to go straight to. One without a photo gets a tile of words.
 */
export function AllCategories({ categories }: CollectionsGridProps) {
  const main = saleLast(mainCategories(categories).filter(has));

  const inside = (c: StorefrontCategory) => {
    const list = categories.filter((x) => x.parentId === c.id && has(x));
    return list.length ? (
      // Above the tile's own link, which covers all of it.
      <ul className="relative z-10 mt-3 flex flex-wrap gap-x-4 text-[15px]">
        {list.map((x) => (
          <li key={x.id}>
            <Link
              href={categoryHref(x)}
              className="inline-block py-1 font-medium underline-offset-4 hover:underline touch:py-2.5"
            >
              {x.name}
            </Link>
          </li>
        ))}
      </ul>
    ) : null;
  };

  return (
    <div
      className={`${container} pt-4 pb-6 text-[15px] leading-[1.45] text-foreground lg:pt-7 lg:pb-14`}
    >
      <h1
        className={`${heading} text-[32px] leading-none tracking-[-0.02em] lg:text-[46px]`}
      >
        Categories
      </h1>
      <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:mt-7 lg:gap-[18px] xl:grid-cols-3">
        {main.map((c) => {
          const link = {
            label: `Shop ${c.name.toLowerCase()}`,
            href: categoryHref(c),
          };
          return (
            <li key={c.id} className="grid">
              {c.imageUrl ? (
                <Tile
                  small
                  low
                  title={c.name}
                  text={count(c.productCount)}
                  link={link}
                  image={{ src: c.imageUrl }}
                >
                  {inside(c)}
                </Tile>
              ) : (
                <div
                  className={`relative flex flex-col justify-between gap-3 bg-secondary p-[18px] text-secondary-foreground md:p-6 lg:p-8 ${bandCorners}`}
                >
                  <div>
                    <h2
                      className={`${heading} text-[24px] leading-[1.1] lg:text-[28px]`}
                    >
                      {c.name}
                    </h2>
                    <p className="mt-2 text-[16px] text-muted-foreground">
                      {count(c.productCount)}
                    </p>
                    {inside(c)}
                  </div>
                  <Link
                    href={link.href}
                    className={`${textLink} self-start after:absolute after:inset-0`}
                  >
                    {link.label}
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <Link
        href="/shop"
        className={`${outlineButton} mt-6 max-md:w-full lg:mt-9`}
      >
        See all products together
      </Link>
    </div>
  );
}
