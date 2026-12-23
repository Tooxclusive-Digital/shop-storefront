import Image from "next/image";
import Link from "next/link";
import type {
  ProductCategoryGridSectionV1,
  TopCategoriesSectionV1,
} from "@/config/types/pages/Home/home-sections.types";
import { listStorefrontCategories } from "@/features/Collections/actions/get-collections";
import { CATEGORY_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { categoryHref, mainCategories } from "../../../adire/lib/categories";
import { cardCorners, container, slides } from "../../lib/styles";
import { saleLast } from "../../layout/header/menu";
import { SectionHead } from "../section-head";
import { Tile } from "../tile";

const count = (n?: number) =>
  n ? `${n} ${n === 1 ? "product" : "products"}` : undefined;

/** The shop's categories in one line of small photos. */
export async function TopCategories({
  config,
}: {
  config: TopCategoriesSectionV1;
}) {
  const categories = saleLast(
    mainCategories(await listStorefrontCategories(), 16),
  );
  if (!categories.length) return null;

  return (
    <section>
      <div className={container}>
        <SectionHead
          title={config.title || "Shop by category"}
          subtitle={config.subtitle}
          link={{ label: "See all", href: "/collections" }}
        />
      </div>
      <ul
        className={`${container} relative flex gap-3 lg:gap-[18px] ${slides}`}
      >
        {categories.map((c) => (
          <li
            key={c.id}
            className="w-24 shrink-0 md:w-32 lg:w-[calc((100%-7*18px)/8)]"
          >
            <Link href={categoryHref(c)} className="group block">
              <span
                className={`relative block aspect-square overflow-hidden bg-secondary ${cardCorners}`}
              >
                <Image
                  src={c.imageUrl || CATEGORY_IMAGE_PLACEHOLDER}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 12vw, 128px"
                  className="object-cover object-[50%_20%]"
                />
              </span>
              <span className="mt-2 block leading-[1.3] font-semibold underline-offset-[3px] group-hover:underline lg:text-[16px]">
                {c.name}
              </span>
              <span className="block text-[14px] text-muted-foreground">
                {count(c.productCount)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The shop's main categories as large tiles, two or three across. */
export async function CategoryTiles({
  config,
}: {
  config: ProductCategoryGridSectionV1;
}) {
  const categories = saleLast(
    mainCategories(await listStorefrontCategories()),
  ).slice(0, 6);
  if (!categories.length) return null;
  const three = categories.length % 3 === 0;

  return (
    <section className={container}>
      <SectionHead
        title={config.title || "Shop by category"}
        subtitle={config.subtitle}
        link={{ label: "See all", href: "/collections" }}
      />
      <div
        className={`grid gap-3 lg:gap-[18px] ${three ? "md:grid-cols-3" : "md:grid-cols-2"}`}
      >
        {categories.map((c, i) => (
          <Tile
            key={c.id}
            title={c.name}
            text={count(c.productCount)}
            link={{
              label: `Shop ${c.name.toLowerCase()}`,
              href: categoryHref(c),
            }}
            image={{ src: c.imageUrl || CATEGORY_IMAGE_PLACEHOLDER }}
            small={categories.length > 2}
            // One left over takes the whole last line.
            wide={!three && categories.length % 2 === 1 && i === 0}
          />
        ))}
      </div>
    </section>
  );
}
