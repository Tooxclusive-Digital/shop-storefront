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
import { listServices } from "@/features/Services/actions/services";
import { formatServicePrice } from "@/features/Services/ui/service-card";
import { container, outlineButton, textLink } from "../../lib/styles";
import { SectionHead } from "../section-head";

const columns = (n: number) =>
  n >= 4
    ? "md:grid-cols-2 lg:grid-cols-4"
    : n === 3
      ? "md:grid-cols-3"
      : n === 2
        ? "md:grid-cols-2"
        : "";

/** Short texts in a row: delivery, returns, where the shop is. */
export function TextColumns({ config }: { config: TextColumnsSectionV1 }) {
  const items = (config.items ?? []).filter((i) => i.title || i.text);
  if (!items.length) return null;
  return (
    <section className={container}>
      <SectionHead title={config.title} />
      <ul
        className={`grid gap-x-12 gap-y-[18px] md:gap-y-10 ${columns(items.length)}`}
      >
        {items.map((item, i) => (
          <li key={i} className="border-t border-foreground pt-4">
            <h3 className="text-[18px] font-medium lg:text-[20px]">
              {item.title}
            </h3>
            {item.text ? (
              <p className="mt-1.5 max-w-[360px] text-[16px] lg:text-[17px]">
                {item.text}
              </p>
            ) : null}
            {item.cta?.label && item.cta.href ? (
              <p className="mt-2 text-[16px] lg:text-[17px]">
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
export function Quotes({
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
        <ul className="mb-7 flex flex-wrap gap-x-8 gap-y-2 text-[17px]">
          {ratings.map((r) => (
            <li key={r.label} className="flex items-center gap-2">
              {r.iconSrc ? (
                <Image src={r.iconSrc} alt="" width={20} height={20} />
              ) : null}
              <span className="font-medium">{r.value}</span>
              <span className="text-muted-foreground">on {r.label}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <ul className={`grid gap-x-12 gap-y-9 lg:gap-y-12 ${columns(across)}`}>
        {shown.map((q, i) => (
          <li key={i}>
            <figure>
              <blockquote
                className={`font-heading leading-[1.35] text-pretty ${across === 1 ? "max-w-[24em] text-[26px] lg:text-[36px]" : "text-[20px] lg:text-[24px]"}`}
              >
                “{q.quote.trim().replace(/^["“]|["”]$/g, "")}”
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3 text-[16px]">
                {q.avatar?.src ? (
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-secondary">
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
                  <span className="font-medium">{q.name}</span>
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
      <ul className="grid grid-cols-3 items-center gap-x-6 gap-y-8 md:grid-cols-4 lg:flex lg:flex-wrap lg:justify-between lg:gap-x-12">
        {brands.map((b, i) => {
          const logo = (
            <span className="relative block h-10 w-full lg:h-12 lg:w-32">
              <Image
                src={b.src}
                alt={b.alt ?? ""}
                fill
                sizes="130px"
                className="object-contain"
              />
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
        className={`grid gap-x-10 gap-y-10 ${columns(Math.min(tiers.length, config.layout?.columns ?? 4))}`}
      >
        {tiers.map((tier) => {
          const label = tier.ctaLabel ?? config.ctaLabel;
          const href = tier.ctaHref ?? config.ctaHref;
          return (
            <li
              key={tier.id}
              className="flex flex-col border-t border-foreground pt-4"
            >
              <h3 className="text-[20px] font-medium">{tier.title}</h3>
              <p className="mt-1 text-[20px]">
                {tier.price}
                {tier.priceSuffix ? (
                  <span className="text-[16px] text-muted-foreground">
                    {" "}
                    {tier.priceSuffix}
                  </span>
                ) : null}
              </p>
              <ul className="mt-4 flex-1 space-y-1.5 text-[17px]">
                {tier.features?.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              {label && href ? (
                <Link href={href} className={`${outlineButton} mt-6`}>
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
  if (!config.services?.length) return null;
  const byId = new Map((await listServices()).map((s) => [s.id, s]));
  const picked = config.services.flatMap((p) => {
    const service = byId.get(p.serviceId);
    return service?.isActive ? [service] : [];
  });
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
      <ul
        className={`grid grid-cols-2 gap-x-3 gap-y-8 lg:gap-x-6 ${columns(Math.min(picked.length, config.layout?.columns ?? 4))}`}
      >
        {picked.map((s) => (
          <li key={s.id}>
            <Link href={`/services/${s.slug}`} className="group block">
              {s.imageUrl ? (
                <span className="relative mb-3 block aspect-4/5 overflow-hidden bg-secondary">
                  <Image
                    src={s.imageUrl}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover"
                  />
                </span>
              ) : null}
              <span className="block text-[17px] leading-[1.35] font-medium underline-offset-4 group-hover:underline">
                {s.name}
              </span>
              <span className="block text-[17px]">{formatServicePrice(s)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
