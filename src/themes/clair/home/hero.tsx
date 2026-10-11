import Image from "next/image";
import Link from "next/link";
import type { HeroConfigV1 } from "@/config/types/pages/Hero/hero.types";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import { addressLine, todayLine } from "@/features/Services/lib/opening-hours";
import { ClockIcon, PinIcon } from "../ui/icons";

const HEADING_SIZE = {
  sm: "text-[34px] md:text-[48px]",
  md: "text-[38px] md:text-[56px]",
  lg: "text-[42px] md:text-[64px]",
  xl: "text-[46px] md:text-[72px]",
} as const;

/** The photo and words of the hero, from either shape the editor saves. */
function heroParts(hero: HeroConfigV1) {
  if (hero.variant === "V2") {
    return { image: hero.image, content: hero.content, layout: hero.layout };
  }
  if (hero.variant === "V3") {
    const first = hero.slides?.[0];
    return {
      image: first?.image,
      content: { ...hero.content, ...(first?.content ?? {}) },
      layout: hero.layout,
    };
  }
  return null;
}

// Today's hours and the address, from the booking profile, so they're
// never a second copy that drifts.
async function HeroFacts() {
  const profile = await getBookingProfile();
  const today = profile ? todayLine(profile.hours, profile.timezone) : null;
  const where = addressLine(profile?.location ?? null);
  if (!today && !where) return null;

  return (
    <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-6 text-[15px]">
      {today ? (
        <span className="flex items-center gap-2">
          <ClockIcon className="size-4.5" />
          {today}
        </span>
      ) : null}
      {where ? (
        <span className="flex items-center gap-2">
          <PinIcon className="size-4.5" />
          {where}
        </span>
      ) : null}
    </div>
  );
}

/**
 * Clair de Lune's hero: the words on one side and a tall photo on the
 * other (the photo's side is a setting), with today's hours and the
 * address under the buttons. On a phone the photo comes first.
 */
export function Hero({ hero }: { hero?: HeroConfigV1 }) {
  if (!hero || hero.enabled === false) return null;
  const parts = heroParts(hero);
  if (!parts) return null;

  const { image, content, layout } = parts;
  const photoLeft =
    (layout as { imagePosition?: string } | undefined)?.imagePosition ===
    "left";
  const size =
    HEADING_SIZE[(layout?.headingSize as keyof typeof HEADING_SIZE) ?? "lg"] ??
    HEADING_SIZE.lg;

  return (
    <section className="mx-auto grid max-w-300 items-center gap-8 px-4 pt-2 pb-14 md:grid-cols-2 md:gap-16 md:px-8 md:pt-8 md:pb-22">
      <div className={photoLeft ? "md:order-2" : undefined}>
        {content?.eyebrow ? (
          <p className="mb-5 text-[15px] font-medium text-muted-foreground">
            {content.eyebrow}
          </p>
        ) : null}
        {content?.heading ? (
          <h1
            className={`${size} leading-[1.02] font-semibold tracking-[-0.035em]`}
          >
            {content.heading}
          </h1>
        ) : null}
        {content?.description ? (
          <p className="mt-6 max-w-125 text-[17px] leading-relaxed text-muted-foreground md:text-[19px]">
            {content.description}
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          {content?.cta?.label ? (
            <Link
              href={content.cta.href || "/services"}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5.5 text-[15px] font-semibold text-primary-foreground hover:opacity-90"
            >
              {content.cta.label}
            </Link>
          ) : null}
          <Link
            href="#services"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-5.5 text-[15px] font-semibold hover:bg-muted"
          >
            See prices
          </Link>
        </div>
        <HeroFacts />
      </div>

      {image?.src ? (
        <div
          className={`relative order-first aspect-4/5 overflow-hidden rounded-[20px] bg-muted ${
            photoLeft ? "md:order-1" : "md:order-2"
          }`}
        >
          <Image
            src={image.src}
            alt={image.alt ?? ""}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      ) : null}
    </section>
  );
}
