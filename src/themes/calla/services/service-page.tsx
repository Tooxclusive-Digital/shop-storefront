import Link from "next/link";
import type {
  StorefrontService,
  StorefrontServiceAddon,
} from "@/features/Services/types/services";
import type { BookingTermsConfig } from "@/features/Services/config/booking-terms";
import type {
  StorefrontOpeningHours,
  StorefrontTeamMember,
} from "@/features/Services/types/booking-profile";
import { CallaBookingPanel } from "./calla-booking-panel";
import { CallaServiceGallery } from "./service-gallery";
import { ServiceFeaturesList } from "@/features/Services/ui/service-features-list";
import { formatServicePrice } from "@/features/Services/ui/service-card";
import { formatDuration } from "@/features/Services/lib/format-duration";
import { SampleTag } from "@/features/preview/sample-tag";

/**
 * Suku's service page: the photos tall on one side (one at a time, with
 * thumbnails); the name, price, description and booking on the other.
 * Without a photo, the details and booking sit in a single centred column.
 */
export function CallaServicePage({
  service,
  addons,
  storeName,
  terms,
  staff,
  hours,
  chosenStaffId,
  chosenDate,
  chosenAt,
  timezone,
}: {
  service: StorefrontService;
  addons: StorefrontServiceAddon[];
  storeName: string;
  terms?: BookingTermsConfig;
  staff?: StorefrontTeamMember[];
  hours?: StorefrontOpeningHours[];
  /** Who to have chosen, arriving from their "Book with" link. */
  chosenStaffId?: string;
  /** The day and time picked before arriving here. */
  chosenDate?: string;
  chosenAt?: string;
  /** The studio's timezone, which booking times are shown in. */
  timezone?: string | null;
}) {
  const price = formatServicePrice(service);
  const meta = [
    formatDuration(service.durationMinutes),
    price,
    service.depositPercent
      ? `${service.depositPercent}% deposit to book`
      : null,
  ].filter(Boolean);

  const details = (
    <div className="px-4 py-10 md:px-18 md:pt-10 md:pb-24">
      <p className="mb-9 text-sm text-muted-foreground">
        <Link
          href={chosenStaffId ? `/services?with=${chosenStaffId}` : "/services"}
          className="hover:text-foreground"
        >
          Services
        </Link>
      </p>
      <h1 className="font-heading text-[44px] leading-none text-balance md:text-[64px]">
        {service.name}
        <SampleTag of={service} inline />
      </h1>
      <p className="mt-5 flex flex-wrap gap-x-[18px] gap-y-1.5 border-b border-border pb-6 text-base">
        {meta.map((m, i) => (
          <span key={i} className={m === price ? "font-semibold" : undefined}>
            {m}
          </span>
        ))}
      </p>
      {service.description ? (
        <p className="mt-6 text-[17px] leading-[1.65] text-foreground/85">
          {service.description}
        </p>
      ) : null}

      <div className="mt-12">
        {service.isBookableOnline ? (
          <CallaBookingPanel
            service={service}
            addons={addons}
            storeName={storeName}
            terms={terms}
            staff={staff}
            hours={hours}
            chosenStaffId={chosenStaffId}
            chosenDate={chosenDate}
            chosenAt={chosenAt}
            timezone={timezone}
          />
        ) : (
          <div className="border-t border-foreground pt-6">
            <p className="font-heading text-[30px]">Booked by enquiry</p>
            <p className="mt-2 text-base text-muted-foreground">
              Tell us what you have in mind and we&apos;ll find a time together.
            </p>
            <Link
              href={`/contact?service=${service.slug}`}
              className="mt-5 inline-flex min-h-12 items-center rounded-[var(--radius-button,2px)] bg-primary px-6 text-[15px] font-medium text-primary-foreground hover:opacity-90"
            >
              Enquire now
            </Link>
          </div>
        )}
      </div>

      {service.featuresHtml ? (
        <div className="mt-14">
          <p className="mb-3 text-[13px] uppercase tracking-[0.14em] text-muted-foreground">
            Included
          </p>
          <ServiceFeaturesList
            featuresHtml={service.featuresHtml}
            className="space-y-2 text-base"
          />
        </div>
      ) : null}
    </div>
  );

  // Every photo, the cover first; an older API sends only the cover.
  const photos = service.images?.length
    ? service.images
    : service.imageUrl
      ? [{ id: service.imageId ?? "cover", url: service.imageUrl, alt: null }]
      : [];

  if (!photos.length) {
    return <div className="mx-auto max-w-3xl">{details}</div>;
  }

  return (
    <div className="grid md:grid-cols-2 md:items-start">
      <CallaServiceGallery photos={photos} name={service.name} />
      <div className="max-w-160">{details}</div>
    </div>
  );
}
