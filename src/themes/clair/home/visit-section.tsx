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
import { storeWhatsAppUrl } from "../layout/whatsapp";
import { realPicture } from "@/themes/adire/lib/names";
import { SampleTag } from "@/features/preview/sample-tag";
import { BUTTON_GHOST, BUTTON_INK, H2, WRAP } from "../ui/section";

/**
 * The map, or a photo of the place, beside the address, opening hours and a way to get in touch,
 * from the booking profile. Hidden without an address or hours. Also
 * Asiko's /contact page, which always has the map.
 */
export default async function ClairVisitSection({
  config,
  asPage = false,
  note,
}: {
  config: VisitSectionV1;
  /** A line under the opening hours. */
  note?: string;
  asPage?: boolean;
}) {
  if (config.enabled === false) return null;

  const profile = await getBookingProfile();
  const address = addressLine(profile?.location ?? null);
  const hasHours = !!profile?.hours.some((h) => h.open);
  if (!address && !hasHours) return null;

  const Title = asPage ? "h1" : "h2";
  // The number typed in for this section, else the store's WhatsApp chat
  // number, so the button isn't lost for want of entering it twice.
  const whatsappUrl =
    config.whatsappUrl?.trim() || storeWhatsAppUrl(await getStorefrontConfig());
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
    <section id="visit" className="bg-accent text-accent-foreground">
      <div
        className={
          photo || mapUrl ? "grid md:grid-cols-[6fr_5fr]" : `${WRAP} max-w-3xl!`
        }
      >
        {photo ? (
          <div className="relative min-h-80 md:min-h-130">
            <Image
              src={photo}
              alt={config.image?.alt ?? ""}
              fill
              sizes="(min-width: 768px) 55vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : mapUrl ? (
          <iframe
            src={mapUrl}
            title={`Map of ${address ?? "our location"}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-80 w-full border-0 bg-muted md:h-full md:min-h-130"
          />
        ) : null}

        <div className="px-5 py-14 md:px-16 md:py-18">
          <Title className={H2}>
            {config.title ||
              (profile?.location?.city
                ? `Find us in ${profile.location.city}`
                : "Find us")}
          </Title>

          {address ? (
            <p className="mt-4 text-[19px] leading-normal">
              {address}
              <SampleTag of={profile?.location} inline />
              {profile?.location?.directions ? (
                <>
                  <br />
                  {profile.location.directions}
                </>
              ) : null}
            </p>
          ) : null}

          {hasHours ? (
            <dl className="mt-6 max-w-100 text-[17px]">
              {groupOpeningHours(profile!.hours).map((row) => (
                <div
                  key={row.days}
                  className="flex justify-between gap-4 border-t border-accent-foreground/25 py-3"
                >
                  <dt>{row.days}</dt>
                  <dd className="font-semibold">{row.time}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {note ? (
            <p className="mt-4 max-w-100 text-[16px] leading-normal">{note}</p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            {directionsUrl ? (
              <Link
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className={BUTTON_INK}
              >
                Get directions
              </Link>
            ) : null}
            {whatsappUrl ? (
              <Link
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className={`${BUTTON_GHOST} text-foreground`}
              >
                Message on WhatsApp
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
