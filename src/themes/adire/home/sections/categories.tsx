import Image from "next/image";
import Link from "next/link";
import type {
  ProductCategoryGridSectionV1,
  TopCategoriesSectionV1,
} from "@/config/types/pages/Home/home-sections.types";
import { listStorefrontCategories } from "@/features/Collections/actions/get-collections";
import { CATEGORY_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { categoryHref, mainCategories } from "../../lib/categories";
import { isSaleName } from "../../lib/names";
import { container, saleText } from "../../lib/styles";
import { SectionHead } from "../section-head";

/** The shop's categories as large names with how many products each has. */
export async function CategoryNames({
  config,
}: {
  config: TopCategoriesSectionV1;
}) {
  const categories = mainCategories(await listStorefrontCategories(), 12);
  if (!categories.length) return null;

  return (
    <section>
      <div className={container}>
        <h2 className="text-[17px] text-muted-foreground">
          {config.title || "Shop by category"}
        </h2>
        {config.subtitle ? (
          <p className="mt-1 text-[17px]">{config.subtitle}</p>
        ) : null}
      </div>
      <ul
        className={`${container} relative mt-2 flex gap-x-[22px] overflow-x-auto [scrollbar-width:none] lg:mt-3 lg:flex-wrap lg:gap-x-10 lg:gap-y-1 [&::-webkit-scrollbar]:hidden`}
      >
        {categories.map((c) => (
          <li key={c.id} className="shrink-0">
            <Link
              href={categoryHref(c)}
              className={`flex min-h-11 items-center font-heading text-[24px] leading-[1.15] tracking-[-0.01em] decoration-1 underline-offset-[8px] hover:underline lg:items-start lg:text-[64px] lg:tracking-[-0.02em] lg:decoration-2 ${
                isSaleName(c.name) ? saleText : ""
              }`}
            >
              {c.name}
              {c.productCount ? (
                <span className="ml-1 self-start pt-1.5 font-sans text-[13px] leading-none tracking-normal text-muted-foreground lg:ml-1.5 lg:pt-3 lg:text-[18px]">
                  <span className="sr-only">, </span>
                  {c.productCount}
                  <span className="sr-only"> products</span>
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The shop's categories as photos. */
export async function CategoryPhotos({
  config,
}: {
  config: ProductCategoryGridSectionV1;
}) {
  const categories = mainCategories(await listStorefrontCategories(), 8);
  if (!categories.length) return null;
  // Rows that come out even: four across, or three when that fits better.
  const three = categories.length % 4 !== 0 && categories.length % 3 === 0;

  return (
    <section className={container}>
      <SectionHead
        title={config.title || "Shop by category"}
        subtitle={config.subtitle}
        link={{ label: "See all", href: "/collections" }}
      />
      <ul
        className={`grid grid-cols-2 gap-x-3 gap-y-7 lg:gap-x-6 lg:gap-y-10 ${three ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}
      >
        {categories.map((c) => (
          <li key={c.id}>
            <Link href={categoryHref(c)} className="group block">
              <span
                className={`relative block overflow-hidden bg-secondary ${three ? "aspect-[4/5] lg:aspect-[5/4]" : "aspect-[4/5]"}`}
              >
                <Image
                  src={c.imageUrl || CATEGORY_IMAGE_PLACEHOLDER}
                  alt=""
                  fill
                  sizes={
                    three
                      ? "(min-width: 1024px) 33vw, 50vw"
                      : "(min-width: 1024px) 25vw, 50vw"
                  }
                  className="object-cover"
                />
              </span>
              <span className="mt-3 flex items-baseline gap-2 text-[17px] lg:text-[20px]">
                <span className="font-medium underline-offset-4 group-hover:underline">
                  {c.name}
                </span>
                {c.productCount ? (
                  <span className="text-[15px] text-muted-foreground lg:text-[16px]">
                    {c.productCount}
                    <span className="sr-only"> products</span>
                  </span>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
