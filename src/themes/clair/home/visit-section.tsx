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
import { BUTTON, BUTTON_GHOST, H2, LABEL, SECTION, WRAP } from "../ui/section";

/**
 * The map beside the address, opening hours and a way to get in touch,
 * from the booking profile. Hidden without an address or hours. Also
 * Clair's /contact page, where the title is the page's h1.
 */
export default async function ClairVisitSection({
  config,
  asPage = false,
}: {
  config: VisitSectionV1;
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
  const mapUrl = resolveMapEmbedUrl(config.mapEmbedUrl, address ?? undefined);
  const directionsUrl = address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : null;

  return (
    <section id="visit" className={asPage ? "py-10 md:py-16" : SECTION}>
      <div
        className={`${WRAP} grid items-start gap-8 md:grid-cols-2 md:gap-14`}
      >
        {mapUrl ? (
          <div className="h-72 overflow-hidden rounded-[20px] bg-muted md:h-105">
            <iframe
              src={mapUrl}
              title={`Map of ${address ?? "our location"}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="size-full border-0"
            />
          </div>
        ) : null}

        <div className={mapUrl ? "" : "md:col-span-2"}>
          <Title className={`${H2} mb-8`}>
            {config.title || "Visit the studio"}
          </Title>

          {address ? (
            <>
              <p className={`${LABEL} mb-2.5`}>Address</p>
              <p className="mb-7 text-[17px] leading-normal">
                {address}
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
              <p className={`${LABEL} mb-2.5`}>Opening hours</p>
              <dl className="mb-8 grid grid-cols-[minmax(0,10rem)_1fr] gap-y-2.5 text-base">
                {groupOpeningHours(profile!.hours).map((row) => (
                  <div key={row.days} className="contents">
                    <dt className="text-muted-foreground">{row.days}</dt>
                    <dd className="font-medium">{row.time}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : null}

          <div className="flex flex-wrap gap-3">
            {whatsappUrl ? (
              <Link
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className={BUTTON}
              >
                Message on WhatsApp
              </Link>
            ) : null}
            {directionsUrl ? (
              <Link
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className={BUTTON_GHOST}
              >
                Get directions
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
