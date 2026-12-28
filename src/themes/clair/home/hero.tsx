import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { HeroConfigV1 } from "@/config/types/pages/Hero/hero.types";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import {
  listServiceCategories,
  listServices,
} from "@/features/Services/actions/services";
import { formatDuration } from "@/features/Services/lib/format-duration";
import { formatServicePrice } from "@/features/Services/ui/service-card";
import { heroSlides, isBookingHero } from "@/themes/booking/photos";
import { oneOfEach } from "@/themes/booking/one-of-each";
import { Hero as ModaveHero } from "@/themes/modave/home/blocks/hero/hero";
import { BUTTON, WRAP } from "../ui/section";
import { FreeTimes } from "./free-times";

const HEADING_SIZE = {
  sm: "text-[36px] md:text-[48px]",
  md: "text-[40px] md:text-[56px]",
  lg: "text-[46px] md:text-[clamp(52px,6vw,76px)]",
  xl: "text-[50px] md:text-[clamp(56px,6.6vw,84px)]",
} as const;

/** How many services the card of free times looks up. */
const SHOWN = 3;

/**
 * Asiko's hero: the words, then a card of the times that are really free
 * next, each a tap from being booked. The photo melts into the shop's soft
 * colour on the other side (which side is a setting); on a phone it comes
 * first. The card does the job of a button to the services, so that button
 * gives the card's link its words; one that leads elsewhere stays.
 */
export async function Hero({ hero }: { hero?: HeroConfigV1 }) {
  if (!hero || hero.enabled === false) return null;
  if (!isBookingHero(hero)) return <ModaveHero hero={hero} />;

  const [services, categories, profile] = await Promise.all([
    listServices(),
    listServiceCategories(),
    getBookingProfile(),
  ]);
  // One from each category, then the shortest: the likeliest to be free today.
  const picked = oneOfEach(
    services.filter((s) => s.isBookableOnline),
    categories,
  )
    .slice(0, SHOWN * 2)
    .map((s, i) => ({ s, i }))
    .sort((a, b) => a.s.durationMinutes - b.s.durationMinutes || a.i - b.i)
    .slice(0, SHOWN)
    .sort((a, b) => a.i - b.i)
    .map(({ s }) => s);

  const { image, content } = heroSlides(hero)[0]!;
  const layout = hero.layout as
    | { imagePosition?: string; headingSize?: keyof typeof HEADING_SIZE }
    | undefined;
  const photoLeft = layout?.imagePosition === "left";
  const size = HEADING_SIZE[layout?.headingSize ?? "lg"] ?? HEADING_SIZE.lg;
  const cta = content.cta?.label ? content.cta : null;
  const ctaToServices = !cta?.href || cta.href === "/services";

  let below: ReactNode = null;
  if (picked.length) {
    below = (
      <FreeTimes
        services={picked.map((s) => ({
          slug: s.slug,
          name: s.name,
          line: `${formatDuration(s.durationMinutes)}, ${formatServicePrice(s)}`,
        }))}
        hours={profile?.hours ?? []}
        timezone={profile?.timezone ?? null}
        linkLabel={cta && ctaToServices ? cta.label : "All services"}
      />
    );
  }

  return (
    <section className="relative -mt-16 overflow-hidden bg-accent text-accent-foreground md:-mt-20">
      {image ? (
        <div
          className={`absolute inset-x-0 top-0 h-[440px] mask-[linear-gradient(to_bottom,#000_80%,transparent)] md:h-full md:w-[56%] md:max-w-[1000px] ${
            photoLeft
              ? "md:right-auto md:mask-[linear-gradient(to_left,transparent,#000_22%)]"
              : "md:left-auto md:mask-[linear-gradient(to_right,transparent,#000_22%)]"
          }`}
        >
          <Image
            src={image.src}
            alt={image.alt ?? ""}
            fill
            priority
            sizes="(min-width: 768px) 56vw, 100vw"
            className={`object-cover object-[50%_30%] ${image.mobileSrc ? "max-md:hidden" : ""}`}
          />
          {image.mobileSrc ? (
            <Image
              src={image.mobileSrc}
              alt={image.alt ?? ""}
              fill
              priority
              sizes="100vw"
              className="object-cover object-[50%_30%] md:hidden"
            />
          ) : null}
          {/* The header's words sit on the photo's top edge. */}
          <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-accent/90 to-transparent" />
        </div>
      ) : null}

      <div className={`${WRAP} relative`}>
        <div
          className={`max-w-[560px] pb-10 md:pt-36 md:pb-18 ${
            image ? "pt-[400px]" : "pt-28"
          } ${photoLeft ? "md:ml-auto" : ""}`}
        >
          {content.eyebrow ? (
            <p className="mb-4 text-[16px] font-medium">{content.eyebrow}</p>
          ) : null}
          {content.heading ? (
            <h1
              className={`${size} leading-none font-semibold tracking-[-0.035em] text-balance`}
            >
              {content.heading}
            </h1>
          ) : null}
          {content.description ? (
            <p className="mt-5 max-w-[480px] text-[17px] leading-normal md:text-[19px]">
              {content.description}
            </p>
          ) : null}
          {cta && (!ctaToServices || !below) ? (
            <Link href={cta.href || "/services"} className={`${BUTTON} mt-7`}>
              {cta.label}
            </Link>
          ) : null}
          {below}
        </div>
      </div>
    </section>
  );
}
