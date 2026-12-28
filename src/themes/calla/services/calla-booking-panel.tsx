"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/shared/ui/input";
import { formatMoneyFromMinor } from "@/shared/utils/format-money";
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
import {
  useBookingFlow,
  type BookingMethod,
  type BookingTransfer,
} from "@/features/Services/hooks/use-booking-flow";
import { BankTransferCard } from "@/features/orders/ui/bank-transfer-card";
import { BankTransferEvidenceSection } from "@/features/orders/ui/BankTransferEvidenceSection";
import {
  fromDateKey,
  startOfToday,
  toDateKey,
} from "@/features/Services/lib/booking-dates";

const BUTTON =
  "inline-flex min-h-12 w-full items-center justify-center rounded-[var(--radius-button,2px)] bg-primary px-6 text-[15px] font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";
const TEXT_LINK =
  "text-[15px] font-medium underline underline-offset-[5px] disabled:opacity-50";
const INPUT =
  "mt-2 h-12 rounded-[var(--radius-button,2px)] border-border bg-transparent text-base";

// Whole amounts without ".00", as on Suku's menu: ₦4,000, not ₦4,000.00.
const money = (minor: number, currency: string) =>
  formatMoneyFromMinor(minor, currency).replace(/([.,])00(?=\D*$)/, "");

// Times are the studio's, in its own timezone: a guest booking from
// another one must see the time they'll actually arrive.
const fmtTime = (iso: string, timeZone?: string) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso));
const fmtLongDate = (iso: string, timeZone?: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone,
  }).format(new Date(iso));

/** "Lagos time", from "Africa/Lagos". */
function zoneLabel(timeZone: string) {
  const city = timeZone.split("/").pop()?.replace(/_/g, " ");
  return city ? `${city} time` : timeZone;
}

const METHOD_LABEL: Record<BookingMethod, string> = {
  paystack: "Pay online",
  bank_transfer: "Bank transfer",
  whatsapp: "Request on WhatsApp",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function addDays(d: Date, n: number) {
  const next = new Date(d);
  next.setDate(next.getDate() + n);
  return next;
}

function StepHeading({
  n,
  title,
  aside,
}: {
  n: number;
  title: string;
  aside?: string;
}) {
  return (
    <div className="mb-4 flex items-baseline gap-3.5">
      <span className="text-[15px] text-muted-foreground">
        {String(n).padStart(2, "0")}
      </span>
      <h2 className="font-heading text-[32px] leading-none md:text-[36px]">
        {title}
      </h2>
      {aside ? (
        <span className="ml-auto text-[15px] text-muted-foreground">
          {aside}
        </span>
      ) : null}
    </div>
  );
}

/**
 * Suku's booking panel: flat and ruled rather than boxed, in the theme's
 * heading face. "Who" (only when two or more people do the service), then
 * "When" as a week of dates and the times free that day, then the guest's
 * details, add-ons and confirm. The logic is the shared useBookingFlow, so
 * it books exactly as every other theme does.
 */
export function CallaBookingPanel({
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
  // Said once, under the times, when the guest is somewhere else.
  const [guestZone, setGuestZone] = useState<string | null>(null);
  useEffect(() => {
    setGuestZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, []);
  const otherZone = !!tz && !!guestZone && guestZone !== tz;
  const b = useBookingFlow({
    service,
    addons,
    staff,
    initialStaffId: chosenStaffId,
    initialDate: chosenDate,
    initialAt: chosenAt,
  });

  // A step change can leave the guest scrolled past a shorter step (on a
  // phone, onto the footer): bring the panel's top back into view.
  const panelRef = useRef<HTMLDivElement>(null);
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
  const setWeekStart = (d: Date) => setWeekAnchor(toDateKey(d));
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [weekStart.getTime()],
  );
  const knowsHours = hours.some((h) => h.open);
  const closedDays = new Set(
    knowsHours ? hours.filter((h) => !h.open).map((h) => h.dayOfWeek) : [],
  );

  // Numbers follow what's shown: "Who" only appears with a choice to make.
  const n = (step: "who" | "when" | "details" | "addons" | "confirm") => {
    const order = [
      ...(b.showStaff ? ["who"] : []),
      "when",
      "details",
      ...(addons.length ? ["addons"] : []),
      "confirm",
    ];
    return order.indexOf(step) + 1;
  };

  const selectedName = b.staffName(b.selectedSlot?.resourceId);
  const withWhom =
    b.showStaff && selectedName ? `with ${selectedName.split(/\s+/)[0]}` : null;

  const topLevelAddons = addons.filter((a) => !a.requiresAddonId);

  return (
    <div ref={panelRef} className="scroll-mt-6">
      {b.activeStep === "datetime" && (
        <div>
          {b.showStaff && (
            <section className="mb-12">
              <StepHeading n={n("who")} title="Who" />
              <div role="radiogroup" aria-label="Who would you like?">
                {[
                  {
                    id: "any",
                    name: "Anyone available",
                    role: null,
                    avatarUrl: null,
                  },
                  ...staff,
                ].map((m) => {
                  const selected = b.staffId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => b.chooseStaff(m.id)}
                      className="flex min-h-16 w-full items-center gap-3.5 border-b border-border py-2.5 text-left"
                    >
                      <span
                        aria-hidden
                        className="flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-foreground"
                      >
                        {selected ? (
                          <span className="size-2.5 rounded-full bg-foreground" />
                        ) : null}
                      </span>
                      {m.id !== "any" ? (
                        <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                          {m.avatarUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={m.avatarUrl}
                              alt=""
                              className="size-full object-cover"
                            />
                          ) : (
                            initials(m.name)
                          )}
                        </span>
                      ) : null}
                      <span className="flex-1 text-base">{m.name}</span>
                      {m.role ? (
                        <span className="text-sm text-muted-foreground">
                          {m.role}
                        </span>
                      ) : m.id === "any" ? (
                        <span className="text-sm text-muted-foreground">
                          Most times
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <section>
            <StepHeading
              n={n("when")}
              title="When"
              aside={new Intl.DateTimeFormat("en-GB", { month: "long" }).format(
                days[3],
              )}
            />
            <div className="flex items-stretch">
              <button
                type="button"
                aria-label="Earlier dates"
                disabled={weekStart <= today}
                onClick={() => setWeekStart(addDays(weekStart, -7))}
                className="flex w-9 shrink-0 items-center justify-center border-y border-border text-foreground disabled:text-muted-foreground/40"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <div className="grid flex-1 grid-cols-7 border-y border-border">
                {days.map((d) => {
                  const key = toDateKey(d);
                  const past = d < today;
                  const closed = closedDays.has(d.getDay());
                  const selected = key === b.date;
                  const label = new Intl.DateTimeFormat("en-GB", {
                    weekday: "short",
                  }).format(d);
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={past || closed}
                      aria-pressed={selected}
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
                      className={`flex flex-col items-center gap-0.5 py-3 ${
                        selected
                          ? "bg-foreground text-background"
                          : past || closed
                            ? "cursor-not-allowed text-muted-foreground/60"
                            : "hover:bg-muted"
                      }`}
                    >
                      <span
                        className={`text-[11px] uppercase tracking-widest ${
                          selected
                            ? "text-background/80"
                            : "text-muted-foreground"
                        }`}
                      >
                        {label}
                      </span>
                      <span
                        className={`font-heading text-[28px] leading-none ${
                          closed ? "line-through" : ""
                        }`}
                      >
                        {d.getDate()}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                aria-label="Later dates"
                onClick={() => setWeekStart(addDays(weekStart, 7))}
                className="flex w-9 shrink-0 items-center justify-center border-y border-border text-foreground"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>

            <div className="mt-5">
              {b.slotsLoading ? (
                <p className="text-base text-muted-foreground">
                  Finding times…
                </p>
              ) : b.visibleSlots.length === 0 ? (
                <p className="text-base text-muted-foreground">
                  {b.chosenFirstName
                    ? `${b.chosenFirstName} has no free times this day. Try another day, or anyone available.`
                    : "No free times this day. Try another day."}
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {b.visibleSlots.map((slot) => {
                    const selected =
                      b.selectedSlot?.startAt === slot.startAt &&
                      b.selectedSlot?.resourceId === slot.resourceId;
                    return (
                      <button
                        key={`${slot.startAt}-${slot.resourceId}`}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => b.setSelectedSlot(slot)}
                        className={`min-h-12 rounded-(--radius-button,2px) border text-[15px] ${
                          selected
                            ? "border-foreground bg-foreground text-background"
                            : "border-border hover:border-foreground"
                        }`}
                      >
                        {fmtTime(slot.startAt, tz)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            {otherZone && tz ? (
              <p className="mt-3 text-[13px] text-muted-foreground">
                Times are in {zoneLabel(tz)}.
              </p>
            ) : null}
          </section>

          <div className="mt-10 border-t border-foreground pt-6">
            {b.selectedSlot ? (
              <>
                <p className="font-heading text-[30px] leading-tight">
                  {fmtLongDate(b.selectedSlot.startAt, tz)},{" "}
                  {fmtTime(b.selectedSlot.startAt, tz)}
                </p>
                <p className="mt-1 mb-5 text-[15px] text-muted-foreground">
                  {service.name}
                  {withWhom ? ` ${withWhom}` : ""} · until{" "}
                  {fmtTime(b.selectedSlot.endAt, tz)}
                </p>
              </>
            ) : (
              <p className="mb-5 text-[15px] text-muted-foreground">
                Choose a day and a time.
              </p>
            )}
            <button
              type="button"
              className={BUTTON}
              disabled={!b.selectedSlot}
              onClick={() => b.goToStep("details")}
            >
              Continue to your details
            </button>
          </div>
        </div>
      )}

      {b.activeStep === "details" && (
        <section>
          <StepHeading n={n("details")} title="Your details" />
          <div className="space-y-5">
            <label className="block text-sm">
              Your name
              <Input
                value={b.guestName}
                onChange={(e) => b.setGuestName(e.target.value)}
                className={INPUT}
                autoComplete="name"
                required
              />
            </label>
            <label className="block text-sm">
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
            <label className="block text-sm">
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
          <div className="mt-8 space-y-4">
            <button
              type="button"
              className={BUTTON}
              onClick={b.goToNextAfterDetails}
            >
              Continue
            </button>
            <button
              type="button"
              className={TEXT_LINK}
              onClick={() => b.goToStep("datetime")}
            >
              Back
            </button>
          </div>
        </section>
      )}

      {b.activeStep === "addons" && (
        <section>
          <StepHeading n={n("addons")} title="Add to your appointment" />
          <div>
            {topLevelAddons.map((addon) => {
              const checked = b.selectedAddonIds.includes(addon.id);
              const dependents = addons.filter(
                (a) => a.requiresAddonId === addon.id,
              );
              return (
                <div key={addon.id} className="border-b border-border py-3.5">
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
                    <div className="mt-3 space-y-3 pl-8">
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
          <div className="mt-8 space-y-4">
            <button
              type="button"
              className={BUTTON}
              onClick={b.goToConfirmFromAddons}
            >
              Continue
            </button>
            <button
              type="button"
              className={TEXT_LINK}
              onClick={() => b.goToStep("details")}
            >
              Back
            </button>
          </div>
        </section>
      )}

      {b.activeStep === "confirm" && b.selectedSlot && (
        <section>
          <StepHeading n={n("confirm")} title="Confirm" />
          <p className="font-heading text-[30px] leading-tight">
            {fmtLongDate(b.selectedSlot.startAt, tz)},{" "}
            {fmtTime(b.selectedSlot.startAt, tz)}
          </p>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {service.name}
            {withWhom ? ` ${withWhom}` : ""} · until{" "}
            {fmtTime(b.selectedSlot.endAt, tz)}
          </p>

          {b.totalLabel ? (
            <div className="mt-6 border-t border-border">
              <div className="flex justify-between gap-4 border-b border-border py-3 text-base">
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
                    className="flex justify-between gap-4 border-b border-border py-3 text-base"
                  >
                    <span>{a.name}</span>
                    <span className="text-muted-foreground">
                      {money(a.priceMinor, a.currency)}
                    </span>
                  </div>
                ))}
              <div className="flex justify-between gap-4 py-3 text-base font-medium">
                <span>Total</span>
                <span>{b.totalLabel.replace(/([.,])00(?=\D*$)/, "")}</span>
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
                  <div
                    role="radiogroup"
                    aria-label="How would you like to book?"
                    className="mt-6 border-t border-border"
                  >
                    {b.bookingMethods.map((m) => {
                      const selected = b.bookingMethod === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => b.setBookingMethod(m)}
                          className="flex min-h-14 w-full items-center gap-3.5 border-b border-border py-2.5 text-left text-base"
                        >
                          <span
                            aria-hidden
                            className="flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-foreground"
                          >
                            {selected ? (
                              <span className="size-2.5 rounded-full bg-foreground" />
                            ) : null}
                          </span>
                          {METHOD_LABEL[m]}
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                {b.bookingMethod !== "whatsapp" ? (
                  <div className="mt-4 text-[15px] leading-relaxed">
                    <div className="flex justify-between gap-4 font-medium">
                      <span>
                        {b.chargeKind === "deposit"
                          ? `Deposit to pay now (${service.depositPercent}%)`
                          : "To pay now"}
                      </span>
                      <span>{money(b.chargeNowMinor, service.currency)}</span>
                    </div>
                    {b.chargeKind === "deposit" ? (
                      <div className="mt-1 flex justify-between gap-4 text-muted-foreground">
                        <span>On the day</span>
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

                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                  {b.bookingMethod === "paystack"
                    ? "Your time is held for 30 minutes while you pay."
                    : b.bookingMethod === "bank_transfer"
                      ? `You'll get the bank details next. Your time is held for 24 hours while you transfer, and once you send proof, until ${storeName} confirms it.`
                      : `${storeName} accepts or declines your request and arranges payment with you. Your time is held for 24 hours while they reply.`}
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

          <label className="mt-6 flex cursor-pointer items-start gap-3 text-[15px] text-muted-foreground">
            <input
              type="checkbox"
              checked={b.termsAccepted}
              onChange={(e) => b.setTermsAccepted(e.target.checked)}
              className="mt-1 size-4 shrink-0 accent-primary"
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

          <div className="mt-8 space-y-4">
            {b.takesPaymentToBook && !b.bookingMethod ? null : (
              <button
                type="button"
                className={BUTTON}
                disabled={
                  b.methodsLoading ||
                  b.isSubmitting ||
                  b.isPaying ||
                  !b.termsAccepted
                }
                onClick={b.book}
              >
                {b.isPaying
                  ? "Waiting for payment…"
                  : b.isSubmitting
                    ? "Booking…"
                    : !b.takesPaymentToBook
                      ? "Confirm booking"
                      : b.bookingMethod === "paystack"
                        ? `Pay ${money(b.chargeNowMinor, service.currency)}${
                            b.chargeKind === "deposit" ? " deposit" : ""
                          }`
                        : b.bookingMethod === "bank_transfer"
                          ? "Book and pay by transfer"
                          : "Send booking request"}
              </button>
            )}
            <button
              type="button"
              className={TEXT_LINK}
              disabled={b.isSubmitting || b.isPaying}
              onClick={() =>
                b.goToStep(addons.length > 0 ? "addons" : "details")
              }
            >
              Back
            </button>
          </div>
        </section>
      )}

      {b.activeStep === "done" && (
        <section>
          <h2 className="font-heading text-[44px] leading-none">
            {b.outcome === "paid"
              ? "You're booked"
              : b.outcome === "received"
                ? "Payment received"
                : b.outcome === "pending"
                  ? "Payment on its way"
                  : b.outcome === "transfer"
                    ? "Your time is held"
                    : b.outcome === "requested"
                      ? "Request sent"
                      : b.hasDeposit
                        ? "Your time is held"
                        : "You're booked"}
          </h2>
          {b.selectedSlot ? (
            <p className="mt-5 font-heading text-[28px] leading-tight">
              {fmtLongDate(b.selectedSlot.startAt, tz)},{" "}
              {fmtTime(b.selectedSlot.startAt, tz)}
              {withWhom ? (
                <span className="block text-[15px] font-sans text-muted-foreground">
                  {service.name} {withWhom}
                </span>
              ) : null}
            </p>
          ) : null}
          <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">
            {b.outcome === "paid" ? (
              <>
                You paid {money(b.chargeNowMinor, service.currency)}
                {b.chargeKind === "deposit"
                  ? `; ${money(b.totalMinor - b.chargeNowMinor, service.currency)} is paid on the day`
                  : ""}
                . We&apos;ve sent a confirmation to{" "}
                <span className="text-foreground">{b.guestEmail}</span>.
              </>
            ) : b.outcome === "received" ? (
              <>
                We have your payment, and {storeName} will confirm your booking
                shortly. They&apos;ll be in touch at{" "}
                <span className="text-foreground">{b.guestEmail}</span>.
              </>
            ) : b.outcome === "pending" ? (
              <>
                We&apos;re confirming your payment. You&apos;ll get an email at{" "}
                <span className="text-foreground">{b.guestEmail}</span> as soon
                as it lands.
              </>
            ) : b.outcome === "transfer" && b.transfer ? (
              <>
                Transfer{" "}
                {b.transfer.kind === "deposit" ? "your deposit of " : ""}
                {money(b.transfer.amountMinor, b.transfer.currency)}
                {b.transfer.holdExpiresAt
                  ? ` by ${fmtLongDate(b.transfer.holdExpiresAt, tz)}, ${fmtTime(b.transfer.holdExpiresAt, tz)}`
                  : ""}{" "}
                to keep this time. Once you&apos;ve paid, send proof and{" "}
                {storeName} will confirm your booking at{" "}
                <span className="text-foreground">{b.guestEmail}</span>.
              </>
            ) : b.outcome === "requested" ? (
              <>
                {storeName} will accept or decline your request. You&apos;ll get
                an email at{" "}
                <span className="text-foreground">{b.guestEmail}</span> once
                it&apos;s confirmed.
              </>
            ) : (
              <>
                We&apos;ve sent a confirmation to{" "}
                <span className="text-foreground">{b.guestEmail}</span> with the
                details and the booking terms.
                {b.hasDeposit
                  ? ` A ${service.depositPercent}% deposit secures it; we'll be in touch to arrange it.`
                  : ""}
              </>
            )}
          </p>

          {b.outcome === "transfer" && b.transfer ? (
            <div className="mt-8">
              <TransferDetails transfer={b.transfer} />
            </div>
          ) : null}

          <div className="mt-8 space-y-4">
            {b.whatsappUrl ? (
              <a
                href={b.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={BUTTON}
              >
                {b.outcome === "requested"
                  ? "Continue on WhatsApp"
                  : "Questions? Message us on WhatsApp"}
              </a>
            ) : null}
            <Link href="/services" className={`${TEXT_LINK} inline-block`}>
              Back to services
            </Link>
          </div>
        </section>
      )}

      <BookingTermsModal
        open={b.termsOpen}
        onClose={() => b.setTermsOpen(false)}
        storeName={storeName}
        terms={terms}
        onAccept={() => b.setTermsAccepted(true)}
      />
    </div>
  );
}

/** Where to send the transfer, and the proof once it's sent: as on an order's page. */
function TransferDetails({ transfer }: { transfer: BookingTransfer }) {
  const [proofSent, setProofSent] = useState(false);
  const { bankDetails: bank } = transfer;

  return (
    <BankTransferCard
      details={{
        bankName: bank.bankName ?? "—",
        accountName: bank.accountName ?? "—",
        accountNumber: bank.accountNumber,
        note: [
          `Use ${transfer.reference} as the payment reference.`,
          bank.instructions,
        ]
          .filter(Boolean)
          .join(" "),
      }}
      amount={money(transfer.amountMinor, transfer.currency)}
      amountValue={String(transfer.amountMinor / 100)}
    >
      <BankTransferEvidenceSection
        payment={{ id: transfer.paymentId, evidenceCount: proofSent ? 1 : 0 }}
        onUploaded={() => {
          setProofSent(true);
          toast.success("Proof of payment sent.");
        }}
      />
    </BankTransferCard>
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
      <label className="flex cursor-pointer items-start gap-3 text-base">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          className="mt-1 size-4 shrink-0 accent-primary"
        />
        <span className="flex-1">
          <span className="flex items-baseline justify-between gap-3">
            <span>{addon.name}</span>
            <span className="text-muted-foreground">
              {money(addon.priceMinor, addon.currency)}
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
