"use client";

import Image from "next/image";
import Link from "next/link";
import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";
import { categoryHref, mainCategories } from "../../adire/lib/categories";
import { cardCorners } from "../lib/styles";
import { saleLast } from "../layout/header/menu";

/** The shop's main categories as small photos, for a page with no products. */
export function CategoryPhotos({
  categories,
}: {
  categories: StorefrontCategory[];
}) {
  const main = saleLast(
    mainCategories(categories).filter(
      (c) => c.imageUrl && c.productCount !== 0,
    ),
  ).slice(0, 12);
  if (!main.length) return null;
  return (
    <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-8 lg:gap-[18px]">
      {main.map((c) => (
        <li key={c.id}>
          <Link href={categoryHref(c)} className="group block">
            <span
              className={`relative block aspect-square overflow-hidden bg-secondary ${cardCorners}`}
            >
              <Image
                src={c.imageUrl!}
                alt=""
                fill
                sizes="(min-width: 1024px) 12vw, (min-width: 640px) 25vw, 33vw"
                className="object-cover object-[50%_20%]"
              />
            </span>
            <span className="mt-2 block text-[15px] leading-[1.3] font-semibold underline-offset-[3px] group-hover:underline">
              {c.name}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
