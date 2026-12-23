import { Suspense } from "react";
import Link from "next/link";
import Image, { getImageProps } from "next/image";
import type {
  HeroConfigV1,
  HeroHeadingSize,
  HeroTextSize,
} from "@/config/types/pages/Hero/hero.types";
import { listStorefrontCategories } from "@/features/Collections/actions/get-collections";
import { getProductBySlugWithVariations } from "@/features/Products/actions/products";
import type { Product } from "@/features/Products/types/products";
import { latest } from "../../adire/home/home-products";
import { cardProps } from "../../adire/lib/card-props";
import { categoryHref, mainCategories } from "../../adire/lib/categories";
import { realPicture } from "../../adire/lib/names";
import {
  bandCorners,
  cardCorners,
  container,
  outlineButton,
  slides,
  solidButton,
} from "../lib/styles";
import { saleLast } from "../layout/header/menu";
import { ProductCard } from "../parts";

type Photo = {
  src: string;
  alt?: string;
  mobileSrc?: string;
  /** Where it leads, when it isn't one product. */
  link?: { label: string; href: string };
};

type Words = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  cta?: { label: string; href: string };
};

/** The products for the band: the ones picked for it, or the ones a shop
 *  coming from another theme had named in its photos. */
function slugsOf(hero: HeroConfigV1): string[] {
  const { show, products } = hero.band ?? {};
  if (show === "photos") return [];
  const picked =
    show === "products"
      ? products
      : hero.variant === "V3"
        ? hero.slides
        : undefined;
  return (picked ?? []).flatMap((p) => (p.productSlug ? [p.productSlug] : []));
}

/** The photos of whichever hero a shop has saved, from any theme. */
function photosOf(hero: HeroConfigV1): Photo[] {
  if (hero.variant === "V3")
    return (hero.slides ?? [])
      .filter((s) => s.image?.src)
      .map((s) => ({
        ...s.image,
        // The first one's link is the main button already.
        link:
          s.content?.cta?.href && s.content.cta.href !== hero.content?.cta?.href
            ? s.content.cta
            : undefined,
      }));
  return "image" in hero && realPicture(hero.image?.src) ? [hero.image] : [];
}

const HEADING: Record<HeroHeadingSize, string> = {
  sm: "text-[34px] lg:text-[clamp(32px,3.3vw,50px)]",
  md: "text-[42px] lg:text-[clamp(38px,4.2vw,62px)]",
  lg: "text-[48px] lg:text-[clamp(44px,5.15vw,78px)]",
  xl: "text-[56px] lg:text-[clamp(50px,6vw,92px)]",
};

const TEXT: Record<HeroTextSize, string> = {
  sm: "text-[16px]",
  md: "text-[16px] lg:text-[18px]",
  lg: "text-[18px] lg:text-[21px]",
};

function BandPhoto({ photo, first }: { photo: Photo; first: boolean }) {
  const alt = photo.alt ?? "";
  const sizes = "(min-width: 1024px) 60vw, 100vw";
  const common = { alt, fill: true, sizes, priority: first } as const;
  const className = "object-cover object-[50%_30%]";
  if (!photo.mobileSrc)
    return (
      <Image {...common} alt={alt} src={photo.src} className={className} />
    );
  const wide = getImageProps({ ...common, src: photo.src }).props;
  const phone = getImageProps({ ...common, src: photo.mobileSrc }).props;
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={wide.srcSet} sizes={sizes} />
      <img {...phone} alt={alt} className={className} />
    </picture>
  );
}

const PHOTO_HEIGHT = "h-[260px] md:h-[340px] lg:h-full lg:min-h-[430px]";

/** The hero's photos or film, on the band's right. */
function Pictures({ hero, photos }: { hero: HeroConfigV1; photos: Photo[] }) {
  const video = hero.variant === "V1" ? hero.video : undefined;
  if (video?.src)
    return (
      <div className={`relative ${PHOTO_HEIGHT}`}>
        {video.poster ? (
          <Image
            src={video.poster}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover"
          />
        ) : null}
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={video.poster}
          className="absolute inset-0 size-full object-cover motion-reduce:hidden"
        >
          <source src={video.src} type={video.type ?? "video/mp4"} />
        </video>
      </div>
    );

  return (
    <ul
      className={`flex snap-x snap-mandatory gap-1 ${slides} ${PHOTO_HEIGHT}`}
    >
      {photos.map((photo, i) => (
        <li
          key={`${photo.src}-${i}`}
          className={`relative h-full shrink-0 snap-start overflow-hidden ${
            photos.length === 1
              ? "w-full"
              : photos.length === 2
                ? "w-[86%] lg:w-[calc(50%-2px)]"
                : "w-[86%] lg:w-[calc((100%-8px)/3)]"
          }`}
        >
          <BandPhoto photo={photo} first={i === 0} />
          {photo.link ? (
            <Link
              href={photo.link.href}
              className={`absolute bottom-4 left-4 bg-background px-4 py-2.5 text-[15px] font-semibold text-foreground underline-offset-4 hover:underline ${cardCorners}`}
            >
              {photo.link.label}
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** How many of the newest stand in the band when none are picked. */
const NEWEST = 4;

/** The picked products as they are now: a price here is never out of date. */
async function BandProducts({ slugs }: { slugs: string[] }) {
  const products = slugs.length
    ? (
        await Promise.all(slugs.map((s) => getProductBySlugWithVariations(s)))
      ).filter((p) => p !== null)
    : ((await latest(NEWEST)) as Product[]);
  if (!products.length) return null;
  return (
    <ul
      className={`relative flex snap-x snap-mandatory scroll-px-3.5 gap-2.5 px-3.5 lg:scroll-px-0 lg:gap-3 lg:p-5 lg:pl-0 ${slides}`}
    >
      {products.map((p, i) => (
        <li
          key={p.id}
          className="w-[158px] shrink-0 snap-start sm:w-[190px] lg:w-[clamp(158px,15vw,236px)]"
        >
          <ProductCard
            {...cardProps(p)}
            boxed
            photoClassName="aspect-5/6 lg:aspect-2/3"
            sizes="(min-width: 1024px) 15vw, 190px"
            priority={i < 4}
          />
        </li>
      ))}
    </ul>
  );
}

const waiting = (count: number) => (
  <div
    aria-hidden
    className="flex gap-2.5 overflow-hidden px-3.5 lg:gap-3 lg:p-5 lg:pl-0"
  >
    {Array.from({ length: count }, (_, i) => (
      <div
        key={i}
        className={`h-[262px] w-[158px] shrink-0 bg-background sm:w-[190px] lg:h-[clamp(310px,26vw,420px)] lg:w-[clamp(158px,15vw,236px)] ${cardCorners}`}
      />
    ))}
  </div>
);

/** A phone's way into the shop: the categories as photos, to swipe. */
async function CategoryPhotos() {
  const categories = saleLast(
    mainCategories(await listStorefrontCategories(), 12).filter(
      (c) => c.imageUrl && c.productCount !== 0,
    ),
  );
  if (categories.length < 2) return null;
  return (
    <nav aria-label="Categories" className="lg:hidden">
      <ul className={`relative flex gap-3 px-3.5 pt-4 md:px-6 ${slides}`}>
        {categories.map((c) => (
          <li key={c.id} className="w-19 shrink-0">
            <Link
              href={categoryHref(c)}
              className="block text-center text-[13px] leading-[1.3] font-medium"
            >
              <Image
                src={c.imageUrl!}
                alt=""
                width={152}
                height={152}
                className={`mb-1.5 size-19 bg-secondary object-cover object-[50%_20%] ${cardCorners}`}
              />
              <span className="line-clamp-2">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Balogun's opening: one band in the shop's bright colour that says what
 * is on and has the products right there to add: the ones the shop picked,
 * or its newest. A hero saved with photos or a film keeps them, on the
 * same band.
 */
export function Hero({ hero }: { hero?: HeroConfigV1 }) {
  return (
    <>
      <Suspense fallback={<div className="h-[118px] lg:hidden" />}>
        <CategoryPhotos />
      </Suspense>
      {hero && hero.enabled !== false ? <Band hero={hero} /> : null}
    </>
  );
}

function Band({ hero }: { hero: HeroConfigV1 }) {
  const slugs = slugsOf(hero);
  const photos = photosOf(hero);
  const words: Words = hero.content ?? {};
  const layout = (hero.layout ?? {}) as {
    headingSize?: HeroHeadingSize;
    textSize?: HeroTextSize;
    ctaStyle?: string;
    align?: string;
  };
  const strip = "bottomStrip" in hero ? hero.bottomStrip : undefined;
  const pictures =
    hero.band?.show !== "products" &&
    !slugs.length &&
    (photos.length > 0 || (hero.variant === "V1" && !!hero.video?.src));
  const centred = layout.align === "center";

  return (
    <div className={`${container} pt-5 lg:pt-6`}>
      <section
        className={`overflow-hidden bg-accent text-accent-foreground lg:grid ${bandCorners} ${
          pictures
            ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"
            : "pb-3.5 lg:grid-cols-[minmax(0,1fr)_auto] lg:pb-0"
        }`}
        // More products than fit slide, and the words keep their room.
        style={
          slugs.length > 4
            ? {
                gridTemplateColumns: "minmax(0, 1.15fr) minmax(0, 2.4fr)",
              }
            : undefined
        }
      >
        <div
          className={`flex flex-col px-[18px] pt-[22px] pb-4 lg:justify-between lg:gap-7 lg:py-9 lg:pr-6 lg:pl-9 ${centred ? "items-center text-center" : "items-start"}`}
        >
          <div>
            {words.eyebrow ? (
              <p className="mb-2 text-[16px] font-semibold">{words.eyebrow}</p>
            ) : null}
            <h1
              className={`font-heading leading-[0.94] font-extrabold font-stretch-[88%] tracking-[-0.03em] text-balance lg:leading-[0.92] ${HEADING[layout.headingSize ?? "lg"]}`}
            >
              {words.heading}
            </h1>
            {words.description ? (
              <p
                className={`mt-3 max-w-[34ch] lg:mt-[18px] ${pictures ? "" : "max-lg:hidden"} ${TEXT[layout.textSize ?? "md"]}`}
              >
                {words.description}
              </p>
            ) : null}
          </div>
          {words.cta?.label && words.cta.href ? (
            <>
              <Link
                href={words.cta.href}
                className={`${layout.ctaStyle === "outline" ? outlineButton : solidButton} mt-4 lg:mt-0 ${pictures ? "" : "max-lg:hidden"}`}
              >
                {words.cta.label}
              </Link>
              {/* On a phone a line of its own is enough, so the products
                  under it are in view from the start. */}
              {pictures ? null : (
                <Link
                  href={words.cta.href}
                  className="mt-1.5 inline-flex min-h-11 items-center text-[16px] font-bold underline underline-offset-4 lg:hidden"
                >
                  {words.cta.label}
                </Link>
              )}
            </>
          ) : null}
        </div>
        {pictures ? (
          <Pictures hero={hero} photos={photos} />
        ) : (
          <Suspense fallback={waiting(Math.min(slugs.length || NEWEST, 4))}>
            <BandProducts slugs={slugs} />
          </Suspense>
        )}
      </section>
      {strip?.text && strip.enabled !== false ? (
        <p className="pt-3.5 text-center text-[15px] text-muted-foreground">
          {strip.text}
        </p>
      ) : null}
    </div>
  );
}
