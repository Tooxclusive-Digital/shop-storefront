"use client";

import {
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  AlertTriangle,
  Users,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Calendar } from "@/shared/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { formatMoneyFromMinor } from "@/shared/utils/format-money";
import { BookingTermsModal } from "@/features/Services/ui/booking-terms-modal";
import type { BookingTermsConfig } from "@/features/Services/config/booking-terms";
import type {
  StorefrontService,
  StorefrontServiceAddon,
} from "@/features/Services/types/services";
import type { StorefrontTeamMember } from "@/features/Services/types/booking-profile";
import {
  useBookingFlow,
  type BookingStep,
} from "@/features/Services/hooks/use-booking-flow";
import {
  fromDateKey,
  startOfToday,
  toDateKey,
} from "@/features/Services/lib/booking-dates";

const STEP_TITLES: Record<BookingStep, string> = {
  datetime: "Choose a date & time",
  details: "Your details",
  addons: "Add-ons",
  confirm: "Confirm booking",
  done: "Booking confirmed",
};

/**
 * One addon's checkbox + optional text-response field. Used both for a
 * top-level addon and for a dependent addon nested inside its parent's
 * card — `children` is where the parent renders its nested dependents.
 */
function AddonRow({
  addon,
  checked,
  onToggle,
  addonResponses,
  setAddonResponses,
  children,
}: {
  addon: StorefrontServiceAddon;
  checked: boolean;
  onToggle: () => void;
  addonResponses: Record<string, string>;
  setAddonResponses: Dispatch<SetStateAction<Record<string, string>>>;
  children?: ReactNode;
}) {
  const price = formatMoneyFromMinor(addon.priceMinor, addon.currency);

  return (
    <div className="rounded-md border px-3.5 py-3 hover:border-primary/50">
      <label className="flex items-start gap-3 text-base cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          className="mt-1 h-4 w-4"
        />
        <span className="flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span>{addon.name}</span>
            <span className="text-muted-foreground">{price}</span>
          </span>
          {addon.description && (
            <span className="mt-1 block text-sm text-muted-foreground">
              {addon.description}
            </span>
          )}
        </span>
      </label>
      {checked && addon.requiresText && (
        <div className="mt-2 pl-7">
          <Label className="text-sm" htmlFor={`addon-text-${addon.id}`}>
            {addon.textLabel ?? "Please provide more details"}
          </Label>
          <Input
            id={`addon-text-${addon.id}`}
            value={addonResponses[addon.id] ?? ""}
            onChange={(e) =>
              setAddonResponses((prev) => ({
                ...prev,
                [addon.id]: e.target.value,
              }))
            }
            className="mt-1.5 h-11"
          />
        </div>
      )}
      {children}
    </div>
  );
}

/**
 * Booking flow, rendered inline on the service page (was BookingModal).
 *
 * Booking is the primary task on this route, not an interruption, so it
 * lives in the page's booking column rather than a dialog. The old modal
 * reset all state on dismiss, so a stray click outside silently destroyed
 * an in-progress booking — inline, there's nothing to dismiss.
 *
 * The terms are the thing that opens in a modal now: reference content the
 * guest reads and closes without losing their place in the form.
 */
export function BookingFlow({
  service,
  addons,
  storeName,
  terms,
  staff = [],
}: {
  service: StorefrontService;
  addons: StorefrontServiceAddon[];
  storeName: string;
  terms?: BookingTermsConfig;
  /** The people who do this service. With two or more, the guest can
   * choose who, or take anyone available. */
  staff?: StorefrontTeamMember[];
}) {
  const {
    activeStep,
    goToStep,
    steps,
    showStaff,
    staffId,
    chooseStaff,
    staffName,
    chosenFirstName,
    date,
    setDate,
    slotsLoading,
    visibleSlots,
    selectedSlot,
    setSelectedSlot,
    guestName,
    setGuestName,
    guestEmail,
    setGuestEmail,
    guestPhone,
    setGuestPhone,
    selectedAddonIds,
    toggleAddon,
    addonResponses,
    setAddonResponses,
    totalLabel,
    hasDeposit,
    termsAccepted,
    setTermsAccepted,
    termsOpen,
    setTermsOpen,
    isSubmitting,
    whatsappUrl,
    goToNextAfterDetails,
    goToConfirmFromAddons,
    submitBooking,
  } = useBookingFlow({ service, addons, staff });

  // Opening the date picker is this panel's own business.
  const [dateOpen, setDateOpen] = useState(false);

  const currentStepIndex = steps.indexOf(activeStep); // -1 for "done"

  return (
    <div className="rounded-lg border p-6">
      <header className="mb-6">
        {currentStepIndex !== -1 && (
          <p className="text-sm font-medium text-muted-foreground">
            Step {currentStepIndex + 1} of {steps.length}
          </p>
        )}
        <h2 className="mt-1 font-heading text-2xl font-normal text-foreground">
          {STEP_TITLES[activeStep]}
        </h2>

        {currentStepIndex !== -1 && (
          <div className="mt-4 flex gap-1.5">
            {steps.map((s, i) => (
              <span
                key={s}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  i <= currentStepIndex ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
        )}
      </header>

      {activeStep === "datetime" && (
        <div className="space-y-4">
          {showStaff && (
            <div>
              <Label className="text-base">Who would you like?</Label>
              <div
                role="radiogroup"
                aria-label="Who would you like?"
                className="mt-2 flex flex-wrap gap-2"
              >
                {[
                  { id: "any", name: "Anyone available", avatarUrl: null },
                  ...staff,
                ].map((m) => {
                  const selected = staffId === m.id;
                  const label =
                    m.id === "any" ? m.name : m.name.split(/\s+/)[0];
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => chooseStaff(m.id)}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full border py-1 pr-4 pl-1 text-base transition-colors ${
                        selected
                          ? "border-foreground ring-1 ring-foreground"
                          : "hover:border-foreground/40"
                      }`}
                    >
                      <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                        {m.id === "any" ? (
                          <Users className="size-4" aria-hidden />
                        ) : m.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={m.avatarUrl}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : (
                          m.name
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((p) => p[0]?.toUpperCase())
                            .join("")
                        )}
                      </span>
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <Label className="text-base">Date</Label>
            <Popover open={dateOpen} onOpenChange={setDateOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="mt-2 flex h-12 w-full items-center justify-between rounded-md border border-input bg-muted px-3 text-left text-base text-foreground transition-colors hover:bg-muted/70"
                >
                  <span className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                    {new Intl.DateTimeFormat("en-GB", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    }).format(fromDateKey(date))}
                  </span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto">
                <Calendar
                  mode="single"
                  required
                  selected={fromDateKey(date)}
                  defaultMonth={fromDateKey(date)}
                  onSelect={(next) => {
                    if (!next) return;
                    setDate(toDateKey(next));
                    setDateOpen(false);
                  }}
                  // Past dates can't be booked; the API would return no
                  // slots for them anyway.
                  disabled={{ before: startOfToday() }}
                  autoFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label className="text-base">Time</Label>
            {slotsLoading ? (
              <p className="mt-2 text-base text-muted-foreground">
                Loading available times…
              </p>
            ) : visibleSlots.length === 0 ? (
              <p className="mt-2 text-base text-muted-foreground">
                {chosenFirstName
                  ? `${chosenFirstName} has no open times on this date. Try another day, or anyone available.`
                  : "No open times on this date — try another day."}
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {visibleSlots.map((slot) => {
                  const time = new Intl.DateTimeFormat("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }).format(new Date(slot.startAt));
                  const selected =
                    selectedSlot?.startAt === slot.startAt &&
                    selectedSlot?.resourceId === slot.resourceId;

                  return (
                    <button
                      key={`${slot.startAt}-${slot.resourceId}`}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`rounded-md border px-4 py-2.5 text-base transition-colors ${
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "hover:border-primary/50"
                      }`}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <Button
            variant="pill"
            className="w-full"
            disabled={!selectedSlot}
            onClick={() => goToStep("details")}
          >
            Next
          </Button>
        </div>
      )}

      {activeStep === "details" && (
        <div className="space-y-4">
          <div>
            <Label className="text-base" htmlFor="guest-name">
              Your name
            </Label>
            <Input
              id="guest-name"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              className="mt-2 h-12"
              required
            />
          </div>
          <div>
            <Label className="text-base" htmlFor="guest-email">
              Email
            </Label>
            <Input
              id="guest-email"
              type="email"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              className="mt-2 h-12"
              required
            />
          </div>
          <div>
            <Label className="text-base" htmlFor="guest-phone">
              Phone
            </Label>
            <Input
              id="guest-phone"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              className="mt-2 h-12"
              required
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant="pillClean"
              className="flex-1"
              onClick={() => goToStep("datetime")}
            >
              Back
            </Button>
            <Button
              variant="pill"
              className="flex-1"
              onClick={goToNextAfterDetails}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {activeStep === "addons" && (
        <div className="space-y-4">
          <div>
            <Label className="text-base">Add-ons (optional)</Label>
            <div className="mt-2 space-y-2">
              {addons
                .filter((addon) => !addon.requiresAddonId)
                .map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  const dependents = addons.filter(
                    (a) => a.requiresAddonId === addon.id,
                  );

                  return (
                    <AddonRow
                      key={addon.id}
                      addon={addon}
                      checked={checked}
                      onToggle={() => toggleAddon(addon.id)}
                      addonResponses={addonResponses}
                      setAddonResponses={setAddonResponses}
                    >
                      {checked && dependents.length > 0 && (
                        <div className="mt-2 pl-7 space-y-2">
                          {/* Says the choice is required before the
                              reader reaches an error telling them so. */}
                          <p className="text-xs text-muted-foreground">
                            Choose one to continue
                          </p>
                          {dependents.map((dependent) => (
                            <AddonRow
                              key={dependent.id}
                              addon={dependent}
                              checked={selectedAddonIds.includes(dependent.id)}
                              onToggle={() => toggleAddon(dependent.id)}
                              addonResponses={addonResponses}
                              setAddonResponses={setAddonResponses}
                            />
                          ))}
                        </div>
                      )}
                    </AddonRow>
                  );
                })}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="pillClean"
              className="flex-1"
              onClick={() => goToStep("details")}
            >
              Back
            </Button>
            <Button
              variant="pill"
              className="flex-1"
              onClick={goToConfirmFromAddons}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {activeStep === "confirm" && (
        <div className="space-y-4">
          <div className="rounded-md border p-3.5 text-base font-medium text-foreground">
            {selectedSlot &&
              `${new Intl.DateTimeFormat("en-GB", {
                weekday: "short",
                month: "short",
                day: "numeric",
              }).format(
                new Date(selectedSlot.startAt),
              )} at ${new Intl.DateTimeFormat("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
              }).format(new Date(selectedSlot.startAt))}`}
            {showStaff && staffName(selectedSlot?.resourceId) ? (
              <span className="block text-sm font-normal text-muted-foreground">
                With {staffName(selectedSlot?.resourceId)}
              </span>
            ) : null}
          </div>

          <p className="text-base text-muted-foreground">
            Your slot is reserved as soon as you book — we&apos;ll email you the
            details.
          </p>

          {totalLabel && (
            <div className="rounded-md border p-3.5 text-base">
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span>{service.name}</span>
                  <span className="text-muted-foreground">
                    {formatMoneyFromMinor(
                      service.priceMinor ?? 0,
                      service.currency,
                    )}
                  </span>
                </div>
                {addons
                  .filter((a) => selectedAddonIds.includes(a.id))
                  .map((a) => (
                    <div
                      key={a.id}
                      className="flex items-baseline justify-between gap-2"
                    >
                      <span>{a.name}</span>
                      <span className="text-muted-foreground">
                        {formatMoneyFromMinor(a.priceMinor, a.currency)}
                      </span>
                    </div>
                  ))}
              </div>
              <div className="mt-2.5 flex items-baseline justify-between gap-2 border-t pt-2.5 font-medium">
                <span>Total</span>
                <span>{totalLabel}</span>
              </div>
            </div>
          )}

          {hasDeposit ? (
            <div className="flex items-start gap-2 rounded-lg border border-amber-300/50 bg-amber-50 px-3.5 py-3">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
              <p className="text-base text-amber-800">
                <strong className="font-semibold">
                  A deposit of {service.depositPercent}% is required to secure
                  this booking.
                </strong>{" "}
                We&apos;ll contact you directly to arrange payment — your
                booking isn&apos;t guaranteed until the deposit is paid.
              </p>
            </div>
          ) : (
            <p className="text-base text-muted-foreground">
              Payment is arranged directly with us — no deposit is required to
              book.
            </p>
          )}

          {/* Terms consent — gates submit, so the guest has to actively
              accept rather than just be shown a link. Opens a modal so they
              never leave the flow. */}
          <label className="flex cursor-pointer items-start gap-2.5 text-base text-muted-foreground">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-primary"
            />
            <span>
              I agree to the{" "}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setTermsOpen(true);
                }}
                className="text-primary underline underline-offset-2"
              >
                Booking Terms &amp; Conditions
              </button>
              , including the cancellation policy.
            </span>
          </label>

          <div className="flex gap-2">
            <Button
              variant="pillClean"
              className="flex-1"
              disabled={isSubmitting}
              onClick={() => goToStep(addons.length > 0 ? "addons" : "details")}
            >
              Back
            </Button>
            <Button
              variant="pill"
              className="flex-1"
              disabled={isSubmitting || !termsAccepted}
              onClick={submitBooking}
            >
              {isSubmitting ? "Confirming…" : "Confirm booking"}
            </Button>
          </div>
        </div>
      )}

      {activeStep === "done" && (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Check className="h-6 w-6 text-primary" aria-hidden />
          </div>

          <p className="text-lg font-medium text-foreground">
            {hasDeposit ? "Your slot is reserved" : "You're booked"}
          </p>

          {selectedSlot && (
            <p className="text-base font-medium text-foreground">
              {new Intl.DateTimeFormat("en-GB", {
                weekday: "long",
                month: "long",
                day: "numeric",
              }).format(new Date(selectedSlot.startAt))}
              {" at "}
              {new Intl.DateTimeFormat("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
              }).format(new Date(selectedSlot.startAt))}
            </p>
          )}

          <p className="text-base text-muted-foreground">
            We&apos;ve sent a confirmation to{" "}
            <strong className="text-foreground">{guestEmail}</strong> with your
            appointment details and the booking terms.
          </p>

          {hasDeposit && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-300/50 bg-amber-50 px-3.5 py-3 text-left">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
              <p className="text-base text-amber-800">
                <strong className="font-semibold">
                  A deposit of {service.depositPercent}% is required to secure
                  this booking.
                </strong>{" "}
                We&apos;ll be in touch to arrange payment.
              </p>
            </div>
          )}

          <div className="space-y-2 pt-2">
            {whatsappUrl && (
              <Button
                asChild
                variant="pill"
                className="w-full bg-[#25D366]! hover:bg-[#1DA851]!"
              >
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  Questions? Message us on WhatsApp
                </a>
              </Button>
            )}
            <Button asChild variant="pillClean" className="w-full">
              <Link href="/services">Back to services</Link>
            </Button>
          </div>
        </div>
      )}

      <BookingTermsModal
        open={termsOpen}
        onClose={() => setTermsOpen(false)}
        storeName={storeName}
        terms={terms}
        onAccept={() => setTermsAccepted(true)}
      />
    </div>
  );
}
