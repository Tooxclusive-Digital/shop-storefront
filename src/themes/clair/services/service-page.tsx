import Link from "next/link";
import type {
  StorefrontService,
  StorefrontServiceAddon,
  StorefrontServiceCategory,
} from "@/features/Services/types/services";
import type { BookingTermsConfig } from "@/features/Services/config/booking-terms";
import type {
  StorefrontOpeningHours,
  StorefrontTeamMember,
} from "@/features/Services/types/booking-profile";
import { ServiceFeaturesList } from "@/features/Services/ui/service-features-list";
import { formatServicePrice } from "@/features/Services/ui/service-card";
import { formatDuration } from "@/features/Services/lib/format-duration";
import { money } from "@/features/Services/lib/booking-format";
import { ClairBookingPanel } from "./clair-booking-panel";
import { ClairServiceGallery } from "./service-gallery";
import { ClockIcon } from "../ui/icons";
import { BUTTON, LABEL, WRAP } from "../ui/section";
import { SampleTag } from "@/features/preview/sample-tag";

/**
 * Asiko's service page, laid out like a product page: the photos
 * and what the service is on the left, the booking card on the right,
 * staying in view. On a phone the card comes after the name and price,
 * before the longer details.
 */
export function ClairServicePage({
  service,
  addons,
  categories,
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
  categories: StorefrontServiceCategory[];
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
  const category = categories.find((c) => c.id === service.categoryId);
  const servicesHref = chosenStaffId
    ? `/services?with=${chosenStaffId}`
    : "/services";
  // Every photo, the cover first; an older API sends only the cover.
  const photos = service.images?.length
    ? service.images
    : service.imageUrl
      ? [{ id: service.imageId ?? "cover", url: service.imageUrl, alt: null }]
      : [];
  const depositMinor =
    service.depositPercent && service.priceMinor
      ? Math.round((service.priceMinor * service.depositPercent) / 100)
      : null;

  return (
    <div className={WRAP}>
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap gap-2 pt-5 pb-7 text-sm text-muted-foreground"
      >
        <Link href={servicesHref} className="hover:text-foreground">
          Services
        </Link>
        {category ? (
          <>
            <span aria-hidden="true">/</span>
            <span>{category.name}</span>
          </>
        ) : null}
        <span aria-hidden="true">/</span>
        <span className="text-foreground">{service.name}</span>
      </nav>

      <div className="grid items-start gap-8 pb-24 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-x-14">
        <div className="md:col-start-1">
          {photos.length ? (
            <div className="mb-8 md:mb-10">
              <ClairServiceGallery photos={photos} name={service.name} />
            </div>
          ) : null}
          <h1 className="text-[36px] leading-[1.05] font-semibold tracking-[-0.03em] md:text-[48px]">
            {service.name}
            <SampleTag of={service} inline />
          </h1>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-base">
            <span className="flex items-center gap-1.5">
              <ClockIcon className="size-4.5" />
              {formatDuration(service.durationMinutes)}
            </span>
            <span className="font-semibold">{formatServicePrice(service)}</span>
            {service.depositPercent ? (
              <span>
                {service.depositPercent}% deposit to book
                {depositMinor
                  ? ` (${money(depositMinor, service.currency)})`
                  : ""}
              </span>
            ) : null}
          </div>
        </div>

        {/* The card's column runs the page's height, so the card can stay
            in view beside the details while they scroll. */}
        <div className="md:col-start-2 md:row-span-2 md:row-start-1 md:self-stretch">
          {service.isBookableOnline ? (
            <ClairBookingPanel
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
            <aside className="rounded-2xl border border-border p-5 md:sticky md:top-6 md:p-7">
              <h2 className="text-xl font-semibold">Booked by enquiry</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                Tell us what you have in mind and we&apos;ll find a time
                together.
              </p>
              <Link
                href={`/contact?service=${service.slug}`}
                className={`${BUTTON} mt-5 min-h-12 w-full`}
              >
                Enquire now
              </Link>
            </aside>
          )}
        </div>

        <div className="md:col-start-1">
          {service.description ? (
            <p className="max-w-155 text-[17px] leading-relaxed text-foreground/85">
              {service.description}
            </p>
          ) : null}

          {service.featuresHtml ? (
            <>
              <p className={`${LABEL} mt-10 mb-3.5`}>What&apos;s included</p>
              <ServiceFeaturesList
                featuresHtml={service.featuresHtml}
                className="space-y-3 text-base"
              />
            </>
          ) : null}

          {addons.length && service.isBookableOnline ? (
            <>
              <p className={`${LABEL} mt-10 mb-1`}>Add to your appointment</p>
              {addons
                .filter((a) => !a.requiresAddonId)
                .map((a) => (
                  <div
                    key={a.id}
                    className="flex justify-between gap-4 border-b border-border py-3.5 text-base"
                  >
                    <span>{a.name}</span>
                    <span className="text-muted-foreground">
                      +{money(a.priceMinor, a.currency)}
                    </span>
                  </div>
                ))}
              <p className="mt-3 text-sm text-muted-foreground">
                You can pick add-ons when you book.
              </p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
