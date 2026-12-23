import Image from "next/image";
import Link from "next/link";
import type {
  BrandCarouselSectionV1,
  FeaturedServicesSectionV1,
  HappyCustomersSectionV1,
  PlatformRatingV1,
  PricingCardsSectionV1,
  TestimonialsSectionV1,
  TextColumnsSectionV1,
} from "@/config/types/pages/Home/home-sections.types";
import { formatServicePrice } from "@/features/Services/ui/service-card";
import { pickedServices } from "../../../adire/home/section-data";
import {
  cardCorners,
  container,
  outlineButton,
  photoCorners,
  textLink,
} from "../../lib/styles";
import { SectionHead } from "../section-head";

const columns = (n: number) =>
  n >= 4
    ? "sm:grid-cols-2 lg:grid-cols-4"
    : n === 3
      ? "md:grid-cols-3"
      : n === 2
        ? "md:grid-cols-2"
        : "";

const box = `bg-secondary p-[18px] text-secondary-foreground lg:p-6 ${cardCorners}`;

/** Short texts in a row: delivery, returns, where the shop is. */
export function TextColumns({ config }: { config: TextColumnsSectionV1 }) {
  const items = (config.items ?? []).filter((i) => i.title || i.text);
  if (!items.length) return null;
  return (
    <section className={container}>
      <SectionHead title={config.title} />
      <ul className={`grid gap-3 lg:gap-[18px] ${columns(items.length)}`}>
        {items.map((item, i) => (
          <li key={i} className={box}>
            <h3 className="text-[18px] leading-tight font-bold">
              {item.title}
            </h3>
            {item.text ? (
              <p className="mt-1.5 max-w-[46ch] text-[16px]">{item.text}</p>
            ) : null}
            {item.cta?.label && item.cta.href ? (
              <p className="mt-2.5">
                <Link href={item.cta.href} className={textLink}>
                  {item.cta.label}
                </Link>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

type Quote = {
  quote: string;
  name: string;
  role?: string;
  rating?: number;
  avatar?: { src: string };
};

/** What customers said, for both kinds of quote section a shop may have. */
function Quotes({
  title,
  subtitle,
  quotes,
  ratings,
}: {
  title?: string;
  subtitle?: string;
  quotes: Quote[];
  ratings?: PlatformRatingV1[];
}) {
  const shown = quotes.filter((q) => q?.quote?.trim());
  if (!shown.length) return null;
  const across = shown.length % 3 === 0 ? 3 : shown.length === 1 ? 1 : 2;
  return (
    <section className={container}>
      <SectionHead title={title} subtitle={subtitle} />
      {ratings?.length ? (
        <ul className="mb-4 flex flex-wrap gap-x-8 gap-y-2 text-[16px]">
          {ratings.map((r) => (
            <li key={r.label} className="flex items-center gap-2">
              {r.iconSrc ? (
                <Image src={r.iconSrc} alt="" width={20} height={20} />
              ) : null}
              <span className="font-bold">{r.value}</span>
              <span className="text-muted-foreground">on {r.label}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <ul className={`grid gap-3 lg:gap-[18px] ${columns(across)}`}>
        {shown.map((q, i) => (
          <li key={i} className={box}>
            <figure className="flex h-full flex-col justify-between gap-5">
              <blockquote
                className={`leading-[1.45] text-pretty ${across === 1 ? "max-w-[34em] text-[20px] lg:text-[24px]" : "text-[17px]"}`}
              >
                “{q.quote.trim().replace(/^["“]|["”]$/g, "")}”
              </blockquote>
              <figcaption className="flex items-center gap-3">
                {q.avatar?.src ? (
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-background">
                    <Image
                      src={q.avatar.src}
                      alt=""
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </span>
                ) : null}
                <span>
                  <span className="font-bold">{q.name}</span>
                  {q.role || q.rating ? (
                    <span className="block text-muted-foreground">
                      {[q.role, q.rating ? `${q.rating} out of 5` : ""]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  ) : null}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

export const Testimonials = ({ config }: { config: TestimonialsSectionV1 }) => (
  <Quotes
    title={config.title}
    subtitle={config.subtitle}
    quotes={config.items ?? []}
  />
);

export const HappyCustomers = ({
  config,
}: {
  config: HappyCustomersSectionV1;
}) => (
  <Quotes
    title={config.title}
    subtitle={config.subtitle}
    quotes={config.slides ?? []}
    ratings={config.platformRatings}
  />
);

/** The brands a shop sells, all in view and standing still. */
export function Brands({ config }: { config: BrandCarouselSectionV1 }) {
  const brands = (config.brands ?? []).filter((b) => b.src);
  if (!brands.length) return null;
  return (
    <section className={container}>
      <SectionHead title={config.title} subtitle={config.subtitle} />
      <ul className="grid grid-cols-3 gap-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-[18px]">
        {brands.map((b, i) => {
          const logo = (
            <span
              className={`flex h-20 items-center justify-center border border-border bg-white p-4 lg:h-24 ${photoCorners}`}
            >
              <span className="relative block size-full">
                <Image
                  src={b.src}
                  alt={b.alt ?? ""}
                  fill
                  sizes="180px"
                  className="object-contain"
                />
              </span>
            </span>
          );
          return (
            <li key={`${b.src}-${i}`}>
              {b.href ? (
                <Link href={b.href} aria-label={b.alt || "Brand"}>
                  {logo}
                </Link>
              ) : (
                logo
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Prices for services a shop writes out by hand. */
export function PriceList({ config }: { config: PricingCardsSectionV1 }) {
  const tiers = config.tiers ?? [];
  if (!tiers.length) return null;
  return (
    <section className={container}>
      <SectionHead
        title={config.title || config.eyebrow}
        subtitle={config.subtitle}
      />
      <ul
        className={`grid gap-3 lg:gap-[18px] ${columns(Math.min(tiers.length, config.layout?.columns ?? 4))}`}
      >
        {tiers.map((tier) => {
          const label = tier.ctaLabel ?? config.ctaLabel;
          const href = tier.ctaHref ?? config.ctaHref;
          return (
            <li key={tier.id} className={`flex flex-col ${box}`}>
              <h3 className="text-[18px] leading-tight font-bold">
                {tier.title}
              </h3>
              <p className="mt-1 text-[24px] leading-tight font-bold">
                {tier.price}
                {tier.priceSuffix ? (
                  <span className="text-[15px] font-normal text-muted-foreground">
                    {" "}
                    {tier.priceSuffix}
                  </span>
                ) : null}
              </p>
              <ul className="mt-3 flex-1 list-disc space-y-1 pl-5 text-[16px]">
                {tier.features?.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              {label && href ? (
                <Link href={href} className={`${outlineButton} mt-5`}>
                  {label}
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Services the shop has picked, with their real names and prices. */
export async function Services({
  config,
}: {
  config: FeaturedServicesSectionV1;
}) {
  const picked = await pickedServices(config);
  if (!picked.length) return null;

  return (
    <section className={container}>
      <SectionHead
        title={config.title || config.eyebrow}
        subtitle={config.subtitle}
        link={
          config.ctaLabel && config.ctaHref
            ? { label: config.ctaLabel, href: config.ctaHref }
            : undefined
        }
      />
      <ul className="grid grid-cols-2 gap-x-3 gap-y-[22px] md:grid-cols-4 lg:gap-x-[18px] lg:gap-y-7">
        {picked.map((s) => (
          <li key={s.id}>
            <Link href={`/services/${s.slug}`} className="group block">
              {s.imageUrl ? (
                <span
                  className={`relative mb-2.5 block aspect-5/6 overflow-hidden bg-secondary ${photoCorners}`}
                >
                  <Image
                    src={s.imageUrl}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="object-cover"
                  />
                </span>
              ) : null}
              <span className="block text-[18px] leading-[1.2] font-bold">
                {formatServicePrice(s)}
              </span>
              <span className="mt-[3px] block leading-[1.35] font-medium underline-offset-[3px] group-hover:underline">
                {s.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
