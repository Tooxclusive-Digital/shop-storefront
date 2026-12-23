import { Suspense } from "react";
import Link from "next/link";
import Image, { getImageProps } from "next/image";
import { ArrowRight } from "lucide-react";
import type {
  HeroConfigV1,
  HeroCtaStyle,
  HeroHeadingSize,
  HeroTextSize,
} from "@/config/types/pages/Hero/hero.types";
import { getProductBySlugWithVariations } from "@/features/Products/actions/products";
import { container, outlineButton, solidButton } from "../lib/styles";
import { ProductPrice } from "../parts";

type Photo = {
  src: string;
  alt?: string;
  mobileSrc?: string;
  /** The product in it. */
  productSlug?: string;
  /** Where it leads, when it isn't one product. */
  link?: { label: string; href: string };
};

type Words = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  cta?: { label: string; href: string };
};

/** The photos of whichever hero a shop has saved, from any theme. */
function photosOf(hero: HeroConfigV1): Photo[] {
  if (hero.variant === "V3") {
    return (hero.slides ?? [])
      .filter((s) => s.image?.src)
      .map((s) => ({
        ...s.image,
        productSlug: s.productSlug || undefined,
        // The first one's link is the main button already.
        link:
          s.content?.cta?.href && s.content.cta.href !== hero.content?.cta?.href
            ? s.content.cta
            : undefined,
      }));
  }
  return "image" in hero && hero.image?.src ? [hero.image] : [];
}

const HEADING: Record<HeroHeadingSize, string> = {
  sm: "text-[32px] lg:text-[44px]",
  md: "text-[36px] lg:text-[54px]",
  lg: "text-[42px] lg:text-[66px]",
  xl: "text-[46px] lg:text-[80px]",
};

const TEXT: Record<HeroTextSize, string> = {
  sm: "text-[16px]",
  md: "text-[17px]",
  lg: "text-[18px] lg:text-[20px]",
};

const HEIGHT = "h-[470px] lg:h-[clamp(480px,68svh,760px)]";

function HeroPhoto({
  photo,
  sizes,
  first,
}: {
  photo: Photo;
  sizes: string;
  first: boolean;
}) {
  const alt = photo.alt ?? "";
  const common = { alt, fill: true, sizes, priority: first } as const;
  const className = "object-cover object-[50%_25%]";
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

const tag =
  "absolute bottom-4 left-4 max-w-[calc(100%-2rem)] rounded-[var(--radius)] bg-background px-3.5 py-2.5 text-[16px] leading-snug text-foreground lg:bottom-6 lg:left-6";

/** The product in a photo: its own name and price, linking to it. */
async function ProductTag({ slug }: { slug: string }) {
  const product = await getProductBySlugWithVariations(slug);
  if (!product) return null;
  return (
    <div className={tag}>
      <Link
        href={`/products/${product.slug}`}
        className="font-medium underline-offset-4 after:absolute after:inset-0 hover:underline"
      >
        {product.name}
      </Link>
      <p>
        <ProductPrice
          regularPrice={product.regular_price}
          salePrice={product.sale_price}
          onSale={product.on_sale}
          priceHtml={product.price_html}
        />
      </p>
    </div>
  );
}

/**
 * Adire's opening: up to three photos side by side (more slide in), each
 * able to name the product in it, with the shop's headline underneath
 * rather than over the pictures.
 */
export function Hero({ hero }: { hero?: HeroConfigV1 }) {
  if (!hero || hero.enabled === false) return null;

  const photos = photosOf(hero);
  const video = hero.variant === "V1" ? hero.video : undefined;
  const words: Words = hero.content ?? {};
  const layout = (hero.layout ?? {}) as {
    headingSize?: HeroHeadingSize;
    textSize?: HeroTextSize;
    ctaStyle?: HeroCtaStyle;
    align?: string;
  };
  const strip = "bottomStrip" in hero ? hero.bottomStrip : undefined;
  const centred = layout.align === "center";
  const across = Math.min(photos.length, 3);

  return (
    <section>
      {video?.src ? (
        <div className={`relative overflow-hidden bg-secondary ${HEIGHT}`}>
          {video.poster ? (
            <Image
              src={video.poster}
              alt=""
              fill
              priority
              sizes="100vw"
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
      ) : photos.length ? (
        <ul
          className={`relative flex snap-x snap-mandatory gap-[3px] overflow-x-auto [scrollbar-width:none] lg:gap-1 [&::-webkit-scrollbar]:hidden ${HEIGHT}`}
        >
          {photos.map((photo, i) => (
            <li
              key={`${photo.src}-${i}`}
              className={`relative h-full shrink-0 snap-start overflow-hidden bg-secondary ${
                across === 1
                  ? "w-full"
                  : across === 2
                    ? "w-[82%] md:w-[calc(50%-2px)]"
                    : "w-[82%] md:w-[calc(50%-2px)] lg:w-[calc((100%-8px)/3)]"
              }`}
            >
              <HeroPhoto
                photo={photo}
                first={i === 0}
                sizes={
                  across === 1
                    ? "100vw"
                    : across === 2
                      ? "(min-width: 768px) 50vw, 82vw"
                      : "(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 82vw"
                }
              />
              {photo.productSlug ? (
                <Suspense fallback={null}>
                  <ProductTag slug={photo.productSlug} />
                </Suspense>
              ) : photo.link ? (
                <Link
                  href={photo.link.href}
                  className={`${tag} font-medium underline-offset-4 hover:underline`}
                >
                  {photo.link.label}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      <div
        className={`${container} flex flex-col gap-5 pt-7 lg:gap-10 lg:pt-10 ${
          centred
            ? "items-center text-center"
            : "lg:flex-row lg:items-end lg:justify-between"
        }`}
      >
        <div>
          {words.eyebrow ? (
            <p className="mb-2 text-[17px] text-muted-foreground">
              {words.eyebrow}
            </p>
          ) : null}
          <h1
            className={`max-w-[13em] font-heading leading-[1.02] font-normal tracking-[-0.02em] text-balance ${HEADING[layout.headingSize ?? "lg"]}`}
          >
            {words.heading}
          </h1>
        </div>
        {words.description || words.cta?.label ? (
          <div
            className={`flex flex-col gap-5 lg:shrink-0 ${
              centred
                ? "items-center"
                : "lg:flex-row lg:items-end lg:gap-10 lg:pb-1.5"
            }`}
          >
            {words.description ? (
              <p
                className={`${centred ? "max-w-[52ch]" : "lg:max-w-[320px]"} ${TEXT[layout.textSize ?? "md"]}`}
              >
                {words.description}
              </p>
            ) : null}
            {words.cta?.label && words.cta.href ? (
              <Link
                href={words.cta.href}
                className={`${layout.ctaStyle === "outline" ? outlineButton : solidButton} max-lg:w-full lg:shrink-0`}
              >
                {words.cta.label}
                {layout.ctaStyle === "arrow" ? (
                  <ArrowRight
                    className="size-5"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                ) : null}
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>

      {strip?.text && strip.enabled !== false ? (
        <div className={`${container} mt-7 lg:mt-10`}>
          <p className="border-y border-border py-3 text-center text-[15px] text-muted-foreground lg:text-[16px]">
            {strip.text}
          </p>
        </div>
      ) : null}
    </section>
  );
}
