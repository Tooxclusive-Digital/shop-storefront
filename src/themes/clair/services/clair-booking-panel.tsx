"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/shared/ui/input";
import { BookingTermsModal } from "@/features/Services/ui/booking-terms-modal";
import type { BookingTermsConfig } from "@/features/Services/config/booking-terms";
import type {
  StorefrontService,
  StorefrontServiceAddon,
} from "@/features/Services/types/services";
import type {
  StorefrontOpeningHours,
  StorefrontTeamMember,
} from "@/features/Services/types/booking-profile";
import { useBookingFlow } from "@/features/Services/hooks/use-booking-flow";
import type { AvailableSlot } from "@/features/Services/actions/services";
import {
  fromDateKey,
  startOfToday,
  toDateKey,
} from "@/features/Services/lib/booking-dates";
import {
  METHOD_LABEL,
  addDays,
  fmtLongDate,
  fmtTime,
  hourIn,
  initials,
  methodNote,
  money,
  zoneLabel,
} from "@/features/Services/lib/booking-format";
import { useOtherTimezone } from "@/features/Services/hooks/use-other-timezone";
import {
  BookingOutcomeText,
  bookButtonLabel,
  bookingOutcomeTitle,
} from "@/features/Services/ui/booking-outcome";
import { BookingTransferDetails } from "@/features/Services/ui/booking-transfer-details";
import { PeopleIcon } from "../ui/icons";
import { BUTTON, BUTTON_GHOST } from "../ui/section";

const INPUT = "mt-2 h-12 rounded-xl text-base";
const FIELD = "mb-3 text-[15px] font-semibold";

const STEP_TITLE = {
  datetime: "Choose a time",
  details: "Your details",
  addons: "Add to your appointment",
  confirm: "Confirm and book",
} as const;

/** Morning, afternoon and evening, in the studio's own hours. */
function byPartOfDay(slots: AvailableSlot[], timeZone?: string) {
  const parts = [
    { label: "Morning", slots: [] as AvailableSlot[] },
    { label: "Afternoon", slots: [] as AvailableSlot[] },
    { label: "Evening", slots: [] as AvailableSlot[] },
  ];
  for (const s of slots) {
    const h = hourIn(s.startAt, timeZone);
    parts[h < 12 ? 0 : h < 17 ? 1 : 2].slots.push(s);
  }
  return parts.filter((p) => p.slots.length);
}

/**
 * Asiko's booking card, beside the service's details: a step at a
 * time with a progress bar ("Step 1 of 3"). Who and when first, as chips,
 * a week of days and the free times by part of day; then the guest's
 * details, any add-ons, and confirm. The logic is the shared
 * useBookingFlow, so it books (and takes payment) exactly as Suku does.
 */
export function ClairBookingPanel({
  service,
  addons,
  storeName,
  terms,
  staff = [],
  hours = [],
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
  /** The store's weekly opening hours, to strike out days it's closed. */
  hours?: StorefrontOpeningHours[];
  /** Who to start with chosen, arriving from their "Book with" link. */
  chosenStaffId?: string;
  /** The day and time picked before arriving here. */
  chosenDate?: string;
  chosenAt?: string;
  /** The studio's timezone (IANA), from its booking profile. */
  timezone?: string | null;
}) {
  const tz = timezone || undefined;
  const otherZone = useOtherTimezone(tz);
  const b = useBookingFlow({
    service,
    addons,
    staff,
    initialStaffId: chosenStaffId,
    initialDate: chosenDate,
    initialAt: chosenAt,
  });

  // A step change can leave the guest scrolled past a shorter step (on a
  // phone, onto the footer): bring the card's top back into view.
  const panelRef = useRef<HTMLElement>(null);
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    const el = panelRef.current;
    if (el && el.getBoundingClientRect().top < 0) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [b.activeStep]);

  const today = startOfToday();
  // The week shown follows the chosen date (a restored draft included)
  // until the guest moves week themselves.
  const [weekAnchor, setWeekAnchor] = useState<string | null>(null);
  const weekStart = fromDateKey(weekAnchor ?? b.date);
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [weekStart.getTime()],
  );
  const knowsHours = hours.some((h) => h.open);
  const closedDays = new Set(
    knowsHours ? hours.filter((h) => !h.open).map((h) => h.dayOfWeek) : [],
  );

  const stepNo =
    b.activeStep === "done"
      ? b.steps.length
      : b.steps.indexOf(b.activeStep) + 1;
  const selectedName = b.staffName(b.selectedSlot?.resourceId);
  const withWhom = b.showStaff
    ? selectedName
      ? `with ${selectedName.split(/\s+/)[0]}`
      : "with whoever is free"
    : null;
  const topLevelAddons = addons.filter((a) => !a.requiresAddonId);
  const back = (to: Parameters<typeof b.goToStep>[0]) => (
    <button
      type="button"
      className="text-[15px] font-semibold underline underline-offset-4 disabled:opacity-50"
      disabled={b.isSubmitting || b.isPaying}
      onClick={() => b.goToStep(to)}
    >
      Back
    </button>
  );

  return (
    <aside
      ref={panelRef}
      aria-label="Book this service"
      className="scroll-mt-6 rounded-2xl border border-border bg-background p-5 md:sticky md:top-6 md:p-7"
    >
      {b.activeStep !== "done" ? (
        <>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-xl font-semibold">
              {STEP_TITLE[b.activeStep]}
            </h2>
            <span className="text-sm text-muted-foreground">
              Step {stepNo} of {b.steps.length}
            </span>
          </div>
          <div
            aria-hidden
            className="mt-4 mb-7 grid gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${b.steps.length}, minmax(0, 1fr))`,
            }}
          >
            {b.steps.map((s, i) => (
              <div
                key={s}
                className={`h-1 rounded-full ${i < stepNo ? "bg-primary" : "bg-muted"}`}
              />
            ))}
          </div>
        </>
      ) : null}

      {b.activeStep === "datetime" && (
        <div>
          {b.showStaff && (
            <div className="mb-7">
              <p className={FIELD}>Who would you like?</p>
              <div
                role="radiogroup"
                aria-label="Who would you like?"
                className="flex flex-wrap gap-2"
              >
                {[
                  { id: "any", name: "Anyone available", avatarUrl: null },
                  ...staff,
                ].map((m) => {
                  const on = b.staffId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => b.chooseStaff(m.id)}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-xl border bg-background py-1.5 pr-4 pl-1.5 text-[15px] font-medium ${
                        on
                          ? "border-foreground shadow-[inset_0_0_0_1px_var(--foreground)]"
                          : "border-border hover:border-foreground"
                      }`}
                    >
                      <span className="relative inline-flex size-8 items-center justify-center overflow-hidden rounded-lg bg-muted text-xs font-semibold text-muted-foreground">
                        {m.id === "any" ? (
                          <PeopleIcon className="size-4" />
                        ) : m.avatarUrl ? (
                          <Image
                            src={m.avatarUrl}
                            alt=""
                            fill
                            sizes="32px"
                            className="object-cover"
                          />
                        ) : (
                          initials(m.name)
                        )}
                      </span>
                      {m.id === "any" ? m.name : m.name.split(/\s+/)[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mb-3 flex items-center justify-between">
            <p className="text-[15px] font-semibold">
              {new Intl.DateTimeFormat("en-GB", {
                month: "long",
                year: "numeric",
              }).format(days[3])}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Earlier dates"
                disabled={weekStart <= today}
                onClick={() => setWeekAnchor(toDateKey(addDays(weekStart, -7)))}
                className="inline-flex size-10 items-center justify-center rounded-[10px] border border-border hover:bg-muted disabled:opacity-40"
              >
                <ChevronLeft className="size-4.5" aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Later dates"
                onClick={() => setWeekAnchor(toDateKey(addDays(weekStart, 7)))}
                className="inline-flex size-10 items-center justify-center rounded-[10px] border border-border hover:bg-muted"
              >
                <ChevronRight className="size-4.5" aria-hidden />
              </button>
            </div>
          </div>

          <div className="mb-7 grid grid-cols-7 gap-1.5">
            {days.map((d) => {
              const key = toDateKey(d);
              const past = d < today;
              const closed = closedDays.has(d.getDay());
              const on = key === b.date;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={past || closed}
                  aria-pressed={on}
                  aria-label={`${new Intl.DateTimeFormat("en-GB", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  }).format(d)}${closed ? ", closed" : ""}`}
                  onClick={() => {
                    // Keep this week in view; only the arrows move it.
                    setWeekAnchor(toDateKey(weekStart));
                    b.setDate(key);
                  }}
                  className={`flex flex-col items-center gap-0.5 rounded-xl border py-2.5 ${
                    on
                      ? "border-foreground bg-foreground text-background"
                      : past || closed
                        ? "cursor-not-allowed border-border bg-secondary text-muted-foreground/70"
                        : "border-border hover:border-foreground"
                  }`}
                >
                  <span
                    className={`text-xs ${on ? "text-background/80" : "text-muted-foreground"}`}
                  >
                    {new Intl.DateTimeFormat("en-GB", {
                      weekday: "short",
                    }).format(d)}
                  </span>
                  <span
                    className={`text-lg font-semibold ${closed ? "line-through" : ""}`}
                  >
                    {d.getDate()}
                  </span>
                </button>
              );
            })}
          </div>

          {b.slotsLoading ? (
            <p className="text-[15px] text-muted-foreground">Finding times…</p>
          ) : b.visibleSlots.length === 0 ? (
            <p className="text-[15px] text-muted-foreground">
              {b.chosenFirstName
                ? `${b.chosenFirstName} has no free times this day. Try another day, or anyone available.`
                : "No free times this day. Try another day."}
            </p>
          ) : (
            byPartOfDay(b.visibleSlots, tz).map((part) => (
              <div key={part.label}>
                <p className="mb-2 text-[13px] text-muted-foreground">
                  {part.label}
                </p>
                <div className="mb-5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {part.slots.map((slot) => {
                    const on =
                      b.selectedSlot?.startAt === slot.startAt &&
                      b.selectedSlot?.resourceId === slot.resourceId;
                    return (
                      <button
                        key={`${slot.startAt}-${slot.resourceId}`}
                        type="button"
                        aria-pressed={on}
                        onClick={() => b.setSelectedSlot(slot)}
                        className={`min-h-11 rounded-lg border text-[15px] font-medium ${
                          on
                            ? "border-foreground bg-foreground text-background"
                            : "border-border hover:border-foreground"
                        }`}
                      >
                        {fmtTime(slot.startAt, tz)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
          {otherZone && tz && b.visibleSlots.length > 0 && !b.slotsLoading ? (
            <p className="-mt-2 mb-4 text-[13px] text-muted-foreground">
              Times are in {zoneLabel(tz)}.
            </p>
          ) : null}

          <div className="mt-2 border-t border-border pt-5">
            {b.selectedSlot ? (
              <>
                <p className="text-base font-semibold">
                  {fmtLongDate(b.selectedSlot.startAt, tz)},{" "}
                  {fmtTime(b.selectedSlot.startAt, tz)} to{" "}
                  {fmtTime(b.selectedSlot.endAt, tz)}
                </p>
                <p className="mt-1 mb-4.5 text-[15px] text-muted-foreground">
                  {service.name}
                  {withWhom ? ` ${withWhom}` : ""}
                </p>
              </>
            ) : (
              <p className="mb-4.5 text-[15px] text-muted-foreground">
                Choose a day and a time.
              </p>
            )}
            <button
              type="button"
              className={`${BUTTON} min-h-12 w-full`}
              disabled={!b.selectedSlot}
              onClick={() => b.goToStep("details")}
            >
              Continue
            </button>
            {b.hasDeposit && b.takesPaymentToBook ? (
              <p className="mt-3 text-sm leading-normal text-muted-foreground">
                {money(b.chargeNowMinor, service.currency)} deposit to book,{" "}
                {money(b.totalMinor - b.chargeNowMinor, service.currency)} at
                the studio.
              </p>
            ) : null}
          </div>
        </div>
      )}

      {b.activeStep === "details" && (
        <div>
          <div className="space-y-4">
            <label className="block text-sm font-medium">
              Your name
              <Input
                value={b.guestName}
                onChange={(e) => b.setGuestName(e.target.value)}
                className={INPUT}
                autoComplete="name"
                required
              />
            </label>
            <label className="block text-sm font-medium">
              Email
              <Input
                type="email"
                value={b.guestEmail}
                onChange={(e) => b.setGuestEmail(e.target.value)}
                className={INPUT}
                autoComplete="email"
                required
              />
            </label>
            <label className="block text-sm font-medium">
              Phone
              <Input
                type="tel"
                value={b.guestPhone}
                onChange={(e) => b.setGuestPhone(e.target.value)}
                className={INPUT}
                autoComplete="tel"
                required
              />
            </label>
          </div>
          <div className="mt-7 flex items-center justify-between gap-4">
            {back("datetime")}
            <button
              type="button"
              className={`${BUTTON} min-h-12 px-8`}
              onClick={b.goToNextAfterDetails}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {b.activeStep === "addons" && (
        <div>
          <div className="divide-y divide-border border-y border-border">
            {topLevelAddons.map((addon) => {
              const checked = b.selectedAddonIds.includes(addon.id);
              const dependents = addons.filter(
                (a) => a.requiresAddonId === addon.id,
              );
              return (
                <div key={addon.id} className="py-3.5">
                  <AddonCheck
                    addon={addon}
                    checked={checked}
                    onToggle={() => b.toggleAddon(addon.id)}
                    response={b.addonResponses[addon.id] ?? ""}
                    onResponse={(v) =>
                      b.setAddonResponses((prev) => ({
                        ...prev,
                        [addon.id]: v,
                      }))
                    }
                  />
                  {checked && dependents.length > 0 && (
                    <div className="mt-3 space-y-3 pl-7">
                      <p className="text-xs text-muted-foreground">
                        Choose one to continue
                      </p>
                      {dependents.map((d) => (
                        <AddonCheck
                          key={d.id}
                          addon={d}
                          checked={b.selectedAddonIds.includes(d.id)}
                          onToggle={() => b.toggleAddon(d.id)}
                          response={b.addonResponses[d.id] ?? ""}
                          onResponse={(v) =>
                            b.setAddonResponses((prev) => ({
                              ...prev,
                              [d.id]: v,
                            }))
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-7 flex items-center justify-between gap-4">
            {back("details")}
            <button
              type="button"
              className={`${BUTTON} min-h-12 px-8`}
              onClick={b.goToConfirmFromAddons}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {b.activeStep === "confirm" && b.selectedSlot && (
        <div>
          <p className="text-base font-semibold">
            {fmtLongDate(b.selectedSlot.startAt, tz)},{" "}
            {fmtTime(b.selectedSlot.startAt, tz)} to{" "}
            {fmtTime(b.selectedSlot.endAt, tz)}
          </p>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {service.name}
            {withWhom ? ` ${withWhom}` : ""}
          </p>

          {b.totalLabel ? (
            <div className="mt-5 border-t border-border text-[15px]">
              <div className="flex justify-between gap-4 border-b border-border py-2.5">
                <span>{service.name}</span>
                <span className="text-muted-foreground">
                  {money(service.priceMinor ?? 0, service.currency)}
                </span>
              </div>
              {addons
                .filter((a) => b.selectedAddonIds.includes(a.id))
                .map((a) => (
                  <div
                    key={a.id}
                    className="flex justify-between gap-4 border-b border-border py-2.5"
                  >
                    <span>{a.name}</span>
                    <span className="text-muted-foreground">
                      {money(a.priceMinor, a.currency)}
                    </span>
                  </div>
                ))}
              <div className="flex justify-between gap-4 py-2.5 font-semibold">
                <span>Total</span>
                <span>{money(b.totalMinor, service.currency)}</span>
              </div>
            </div>
          ) : null}

          {b.takesPaymentToBook ? (
            b.bookingMethods.length === 0 ? (
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                This service is booked by enquiry. Get in touch with {storeName}{" "}
                to arrange it.
              </p>
            ) : (
              <>
                {b.bookingMethods.length > 1 ? (
                  <div className="mt-5">
                    <p className={FIELD}>How would you like to book?</p>
                    <div
                      role="radiogroup"
                      aria-label="How would you like to book?"
                      className="flex flex-wrap gap-2"
                    >
                      {b.bookingMethods.map((m) => {
                        const on = b.bookingMethod === m;
                        return (
                          <button
                            key={m}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => b.setBookingMethod(m)}
                            className={`min-h-11 rounded-lg border px-4 text-[15px] font-medium ${
                              on
                                ? "border-foreground bg-foreground text-background"
                                : "border-border hover:border-foreground"
                            }`}
                          >
                            {METHOD_LABEL[m]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {b.bookingMethod !== "whatsapp" ? (
                  <div className="mt-5 rounded-2xl bg-secondary p-4 text-[15px]">
                    <div className="flex justify-between gap-4 font-semibold">
                      <span>
                        {b.chargeKind === "deposit"
                          ? `Deposit today (${service.depositPercent}%)`
                          : "To pay today"}
                      </span>
                      <span>{money(b.chargeNowMinor, service.currency)}</span>
                    </div>
                    {b.chargeKind === "deposit" ? (
                      <div className="mt-1 flex justify-between gap-4 text-muted-foreground">
                        <span>At the studio</span>
                        <span>
                          {money(
                            b.totalMinor - b.chargeNowMinor,
                            service.currency,
                          )}
                        </span>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {methodNote(b.bookingMethod, storeName)}
                </p>
              </>
            )
          ) : (
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              {b.hasDeposit
                ? `A ${service.depositPercent}% deposit secures this booking. We'll be in touch to arrange it, and your booking isn't guaranteed until it's paid.`
                : "Payment is arranged directly with us. No deposit is needed to book."}
            </p>
          )}

          <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={b.termsAccepted}
              onChange={(e) => b.setTermsAccepted(e.target.checked)}
              className="mt-0.5 size-4 shrink-0 accent-primary"
            />
            <span>
              I agree to the{" "}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  b.setTermsOpen(true);
                }}
                className="text-foreground underline underline-offset-2"
              >
                booking terms
              </button>
              , including the cancellation policy.
            </span>
          </label>

          {b.takesPaymentToBook && !b.bookingMethod ? null : (
            <button
              type="button"
              className={`${BUTTON} mt-6 min-h-12 w-full`}
              disabled={
                b.methodsLoading ||
                b.isSubmitting ||
                b.isPaying ||
                !b.termsAccepted
              }
              onClick={b.book}
            >
              {bookButtonLabel(b, service.currency)}
            </button>
          )}
          <div className="mt-4">
            {back(addons.length > 0 ? "addons" : "details")}
          </div>
        </div>
      )}

      {b.activeStep === "done" && (
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {bookingOutcomeTitle(b)}
          </h2>
          {b.selectedSlot ? (
            <p className="mt-3 text-base font-semibold">
              {fmtLongDate(b.selectedSlot.startAt, tz)},{" "}
              {fmtTime(b.selectedSlot.startAt, tz)}
              <span className="block text-[15px] font-normal text-muted-foreground">
                {service.name}
                {withWhom && selectedName ? ` ${withWhom}` : ""}
              </span>
            </p>
          ) : null}
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            <BookingOutcomeText
              b={b}
              service={service}
              storeName={storeName}
              timeZone={tz}
            />
          </p>

          {b.outcome === "transfer" && b.transfer ? (
            <div className="mt-6">
              <BookingTransferDetails transfer={b.transfer} />
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            {b.whatsappUrl ? (
              <a
                href={b.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={BUTTON}
              >
                {b.outcome === "requested"
                  ? "Continue on WhatsApp"
                  : "Message us on WhatsApp"}
              </a>
            ) : null}
            <Link href="/services" className={BUTTON_GHOST}>
              Back to services
            </Link>
          </div>
        </div>
      )}

      <BookingTermsModal
        open={b.termsOpen}
        onClose={() => b.setTermsOpen(false)}
        storeName={storeName}
        terms={terms}
        onAccept={() => b.setTermsAccepted(true)}
      />
    </aside>
  );
}

function AddonCheck({
  addon,
  checked,
  onToggle,
  response,
  onResponse,
}: {
  addon: StorefrontServiceAddon;
  checked: boolean;
  onToggle: () => void;
  response: string;
  onResponse: (v: string) => void;
}) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-[15px]">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          className="mt-1 size-4 shrink-0 accent-primary"
        />
        <span className="flex-1">
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-medium">{addon.name}</span>
            <span className="text-muted-foreground">
              +{money(addon.priceMinor, addon.currency)}
            </span>
          </span>
          {addon.description ? (
            <span className="mt-0.5 block text-sm text-muted-foreground">
              {addon.description}
            </span>
          ) : null}
        </span>
      </label>
      {checked && addon.requiresText ? (
        <label className="mt-3 block pl-7 text-sm">
          {addon.textLabel ?? "Please tell us more"}
          <Input
            value={response}
            onChange={(e) => onResponse(e.target.value)}
            className={INPUT}
          />
        </label>
      ) : null}
    </div>
  );
}
