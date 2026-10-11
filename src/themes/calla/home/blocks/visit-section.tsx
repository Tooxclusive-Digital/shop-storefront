import Link from "next/link";
import type { VisitSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import {
  addressLine,
  groupOpeningHours,
} from "@/features/Services/lib/opening-hours";
import { resolveMapEmbedUrl } from "@/features/Contact/lib/map-embed-url";
import { SECTION, WRAP } from "./section-heading";

/**
 * Where to find the business and when it's open, from the booking
 * profile, beside a map of the address. Hidden when neither an address nor
 * any opening hours are set. Also Calla's /contact page.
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

  const mapUrl = resolveMapEmbedUrl(config.mapEmbedUrl, address ?? undefined);
  const directionsUrl = address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : null;

  return (
    <section id="visit" className={asPage ? "py-14 md:py-20" : SECTION}>
      <div
        className={`${WRAP} grid items-stretch gap-10 md:grid-cols-2 md:gap-18`}
      >
        <div>
          <Title className="mb-10 font-heading text-[44px] leading-none md:text-[64px]">
            {config.title || "Find us"}
          </Title>

          {address ? (
            <>
              <p className="mb-3 text-[13px] uppercase tracking-[0.14em] text-muted-foreground">
                Address
              </p>
              <p className="mb-9 text-lg leading-relaxed">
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
              <p className="mb-3 text-[13px] uppercase tracking-[0.14em] text-muted-foreground">
                Hours
              </p>
              <dl className="mb-10">
                {groupOpeningHours(profile!.hours).map((row) => (
                  <div
                    key={row.days}
                    className="flex items-baseline gap-3 py-2 text-[17px]"
                  >
                    <dt>{row.days}</dt>
                    <span
                      aria-hidden="true"
                      className="flex-1 -translate-y-1 border-b border-dotted border-muted-foreground/60"
                    />
                    <dd>{row.time}</dd>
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
                className="inline-flex min-h-12 items-center rounded-[var(--radius-button,2px)] bg-primary px-6 text-[15px] font-medium text-primary-foreground hover:opacity-90"
              >
                Message on WhatsApp
              </Link>
            ) : null}
            {directionsUrl ? (
              <Link
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center rounded-[var(--radius-button,2px)] border border-foreground px-6 text-[15px] font-medium hover:bg-foreground hover:text-background"
              >
                Directions
              </Link>
            ) : null}
          </div>
        </div>

        {mapUrl ? (
          <div className="min-h-90 overflow-hidden bg-muted md:min-h-130">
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
