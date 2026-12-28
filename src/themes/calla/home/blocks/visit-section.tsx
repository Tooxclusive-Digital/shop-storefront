import Image from "next/image";
import Link from "next/link";
import type { VisitSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import {
  addressLine,
  groupOpeningHours,
} from "@/features/Services/lib/opening-hours";
import { resolveMapEmbedUrl } from "@/features/Contact/lib/map-embed-url";
import { realPicture } from "@/themes/adire/lib/names";
import { SampleTag } from "@/features/preview/sample-tag";
import { BUTTON_DARK, BUTTON_OUTLINE, H2, PAGE_SECTION, WRAP } from "../../ui";

/**
 * Where to find the business and when it's open, from the booking
 * profile, beside a photo of the place or else a map. Hidden when neither
 * an address nor any opening hours are set. Also Suku's /contact page,
 * which always has the map.
 */
export default async function VisitSection({
  config,
  asPage = false,
}: {
  config: VisitSectionV1;
  /** As /contact's own content: the title is the page's h1. */
  asPage?: boolean;
}) {
  if (config.enabled === false) return null;

  const profile = await getBookingProfile();
  const address = addressLine(profile?.location ?? null);
  const hasHours = !!profile?.hours.some((h) => h.open);
  if (!address && !hasHours) return null;

  const Title = asPage ? "h1" : "h2";
  // The number typed in for this section, else the store's WhatsApp chat
  // number (as the order page uses), so the button isn't lost for want of
  // entering the same number twice.
  const chat = (await getStorefrontConfig()).footer?.whatsapp;
  const chatPhone = chat?.enabled ? chat.agents?.[0]?.phone : null;
  const whatsappUrl =
    config.whatsappUrl?.trim() ||
    (chatPhone ? `https://wa.me/${chatPhone.replace(/\D/g, "")}` : null);

  // The sample shop's photo only goes with the sample shop's address.
  const photo =
    asPage || (config.image?.is_sample && !profile?.location?.is_sample)
      ? null
      : realPicture(config.image?.src);
  const mapUrl = photo
    ? null
    : resolveMapEmbedUrl(config.mapEmbedUrl, address ?? undefined);
  const directionsUrl = address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : null;

  return (
    <section id="visit" className={asPage ? "py-14 md:py-20" : PAGE_SECTION}>
      <div
        className={`${WRAP} grid items-center gap-9 md:gap-14 ${
          photo || mapUrl ? "md:grid-cols-[4fr_3fr]" : "max-w-3xl!"
        }`}
      >
        <div className="py-2">
          <Title className={H2}>{config.title || "Come and see us"}</Title>

          {address ? (
            <>
              <p className="mt-5 text-[19px] leading-normal">
                {address}
                <SampleTag of={profile?.location} inline />
                {profile?.location?.directions ? (
                  <>
                    <br />
                    {profile.location.directions}
                  </>
                ) : null}
              </p>
            </>
          ) : null}

          {hasHours ? (
            <>
              <dl className="mt-6 border-b border-border">
                {groupOpeningHours(profile!.hours).map((row) => (
                  <div
                    key={row.days}
                    className="flex justify-between gap-4 border-t border-border py-3 text-[17px]"
                  >
                    <dt>{row.days}</dt>
                    <dd className="font-semibold">{row.time}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : null}

          <div className="mt-7 flex flex-wrap gap-3">
            {directionsUrl ? (
              <Link
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className={BUTTON_DARK}
              >
                Get directions
              </Link>
            ) : null}
            {whatsappUrl ? (
              <Link
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className={BUTTON_OUTLINE}
              >
                Message on WhatsApp
              </Link>
            ) : null}
          </div>
        </div>

        {photo ? (
          <div className="relative aspect-4/3 self-center overflow-hidden bg-muted md:order-first">
            <Image
              src={photo}
              alt={config.image?.alt ?? ""}
              fill
              sizes="(min-width: 768px) 57vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}
        {mapUrl ? (
          <div className="min-h-90 overflow-hidden bg-muted md:order-first md:min-h-120">
            <iframe
              src={mapUrl}
              title={`Map of ${address ?? "our location"}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-90 w-full border-0 md:min-h-130"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
