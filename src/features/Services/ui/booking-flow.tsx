"use client";

import {
  useEffect,
  useMemo,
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
import { toast } from "sonner";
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
import type { AvailableSlot } from "@/features/Services/actions/services";
import type { StorefrontTeamMember } from "@/features/Services/types/booking-profile";
import {
  clearBookingDraft,
  loadBookingDraft,
  saveBookingDraft,
} from "@/features/Services/lib/booking-draft";

type Step = "datetime" | "details" | "addons" | "confirm" | "done";

// "done" is a terminal state, not part of the numbered sequence — the
// guest never navigates back to it, so it doesn't get a step number.
// "addons" is inserted into the sequence at render time only when the
// service actually has add-ons to offer (see `steps` below) — a service
// with none skips straight from "details" to "confirm".
const ALL_STEPS: Step[] = ["datetime", "details", "addons", "confirm"];

const STEP_TITLES: Record<Step, string> = {
  datetime: "Choose a date & time",
  details: "Your details",
  addons: "Add-ons",
  confirm: "Confirm booking",
  done: "Booking confirmed",
};

/**
 * Local calendar date as YYYY-MM-DD. Deliberately not
 * toISOString().slice(0,10) — that converts to UTC first, so anyone west of
 * UTC in the evening gets tomorrow's date as "today".
 */
function toDateKey(d: Date) {
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function todayISO() {
  return toDateKey(new Date());
}

/** Parses YYYY-MM-DD as a LOCAL date (new Date(str) would treat it as UTC). */
function fromDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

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

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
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
  const [activeStep, setActiveStep] = useState<Step>("datetime");

  // Who: "any" books whoever is free at the chosen time.
  const showStaff = staff.length >= 2;
  const [staffId, setStaffId] = useState<string>("any");

  // Step 1: date & time
  const [date, setDate] = useState(todayISO());
  const [dateOpen, setDateOpen] = useState(false);
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);

  // Step 2: your info
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");

  // Step 3: add-ons + confirm
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [addonResponses, setAddonResponses] = useState<Record<string, string>>(
    {},
  );
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  // Restore a draft for this exact service on first mount only — a resume
  // link always lands the guest back on the service page it was saved
  // from, so there's nothing to key this off besides the slug matching.
  const [pendingSlotRestore, setPendingSlotRestore] = useState<{
    startAt: string;
    resourceId: string;
  } | null>(null);
  const [hasRestored, setHasRestored] = useState(false);

  useEffect(() => {
    if (hasRestored) return;
    setHasRestored(true);

    const draft = loadBookingDraft();
    if (!draft || draft.serviceSlug !== service.slug) return;

    setDate(draft.date);
    setGuestName(draft.guestName);
    setGuestEmail(draft.guestEmail);
    setGuestPhone(draft.guestPhone);
    setSelectedAddonIds(draft.selectedAddonIds);
    setAddonResponses(draft.addonResponses);
    if (draft.selectedSlot) setPendingSlotRestore(draft.selectedSlot);

    toast.info("Picked up where you left off.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goToStep = (next: Step) => setActiveStep(next);

  const steps =
    addons.length > 0 ? ALL_STEPS : ALL_STEPS.filter((s) => s !== "addons");

  const hasDeposit = !!service.depositPercent;

  const selectedAddonsTotalMinor = addons
    .filter((a) => selectedAddonIds.includes(a.id))
    .reduce((sum, a) => sum + a.priceMinor, 0);
  const totalMinor = (service.priceMinor ?? 0) + selectedAddonsTotalMinor;
  const totalLabel =
    service.priceMinor !== null
      ? formatMoneyFromMinor(totalMinor, service.currency)
      : null;

  // One button per time. With a person chosen, only their times; with
  // anyone, each time once, booked with the first person free then.
  const visibleSlots = useMemo(() => {
    if (staffId !== "any") return slots.filter((s) => s.resourceId === staffId);
    const seen = new Set<string>();
    return slots.filter((s) => {
      if (seen.has(s.startAt)) return false;
      seen.add(s.startAt);
      return true;
    });
  }, [slots, staffId]);

  const chooseStaff = (id: string) => {
    setStaffId(id);
    if (selectedSlot && id !== "any" && selectedSlot.resourceId !== id) {
      setSelectedSlot(null);
    }
  };

  const staffName = (resourceId?: string | null) =>
    staff.find((m) => m.id === resourceId)?.name ?? null;
  const chosenFirstName =
    staffId === "any" ? null : (staffName(staffId)?.split(/\s+/)[0] ?? null);

  useEffect(() => {
    let cancelled = false;
    setSelectedSlot(null);
    setSlotsLoading(true);

    fetch(`/api/storefront-services/${service.slug}/availability?date=${date}`)
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((json) => {
        if (cancelled) return;
        const fetchedSlots = (json?.data ?? json) as AvailableSlot[];
        setSlots(fetchedSlots);

        if (pendingSlotRestore) {
          const match = fetchedSlots.find(
            (s) =>
              s.startAt === pendingSlotRestore.startAt &&
              s.resourceId === pendingSlotRestore.resourceId,
          );
          // Still available — restore it silently. If it's gone (someone
          // else booked it, or it fell off the schedule), do nothing and
          // let the guest just pick a new time; there's no server-side
          // hold backing this, so it can go stale.
          if (match) setSelectedSlot(match);
          setPendingSlotRestore(null);
        }
      })
      .catch(() => {
        if (!cancelled) setSlots([]);
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // pendingSlotRestore is intentionally read via closure only — it's a
    // one-shot restore consumed inside this effect, not something that
    // should re-trigger the fetch when it's cleared.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service.slug, date]);

  // Persist a resumable draft as the guest progresses. Skipped once nothing
  // has been chosen yet (nothing worth resuming) and once booking is done
  // (nothing left to resume — see the clear below instead).
  useEffect(() => {
    if (activeStep === "done") return;
    if (!selectedSlot && !guestName && !guestEmail) return;

    saveBookingDraft({
      serviceSlug: service.slug,
      serviceName: service.name,
      date,
      selectedSlot: selectedSlot
        ? { startAt: selectedSlot.startAt, resourceId: selectedSlot.resourceId }
        : null,
      guestName,
      guestEmail,
      guestPhone,
      selectedAddonIds,
      addonResponses,
    });
  }, [
    activeStep,
    service.slug,
    service.name,
    date,
    selectedSlot,
    guestName,
    guestEmail,
    guestPhone,
    selectedAddonIds,
    addonResponses,
  ]);

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) => {
      if (prev.includes(addonId)) {
        // Unchecking an addon also drops anything that requires it — a
        // dependent addon (e.g. transportation) never makes sense selected
        // on its own once its requirement (e.g. home service) is gone.
        const dependentIds = addons
          .filter((a) => a.requiresAddonId === addonId)
          .map((a) => a.id);
        return prev.filter(
          (id) => id !== addonId && !dependentIds.includes(id),
        );
      }
      return [...prev, addonId];
    });
  };

  /**
   * Advance from details to the next step (add-ons, or straight to confirm
   * if this service has none). Email verification used to sit between details
   * and confirm, but it was the only step that forced the guest away to fetch
   * a code. Reachability is proven by the confirmation email instead.
   */
  const goToNextAfterDetails = () => {
    if (!guestName.trim() || !guestEmail.trim() || !guestPhone.trim()) {
      toast.error("Name, email, and phone are required.");
      return;
    }
    goToStep(addons.length > 0 ? "addons" : "confirm");
  };

  /**
   * A parent add-on whose dependents are all unpicked.
   *
   * Checking "home service" reveals the options that go with it, but
   * nothing forced a choice — so a booking could be submitted asking for
   * home service with no travel option attached, which the merchant then
   * has to chase.
   */
  const parentMissingDependent = () =>
    addons.find((parent) => {
      if (!selectedAddonIds.includes(parent.id)) return false;
      const dependents = addons.filter((a) => a.requiresAddonId === parent.id);
      if (dependents.length === 0) return false;
      return !dependents.some((d) => selectedAddonIds.includes(d.id));
    });

  const goToConfirmFromAddons = () => {
    const missingDependent = parentMissingDependent();
    if (missingDependent) {
      toast.error(`Please choose an option for ${missingDependent.name}.`);
      return;
    }

    const missingDependentOnSubmit = parentMissingDependent();
    if (missingDependentOnSubmit) {
      toast.error(
        `Please choose an option for ${missingDependentOnSubmit.name}.`,
      );
      return;
    }

    const missingResponse = addons.find(
      (a) =>
        a.requiresText &&
        selectedAddonIds.includes(a.id) &&
        !addonResponses[a.id]?.trim(),
    );
    if (missingResponse) {
      toast.error(
        `Please answer "${missingResponse.textLabel ?? missingResponse.name}" for ${missingResponse.name}.`,
      );
      return;
    }
    goToStep("confirm");
  };

  const submitBooking = async () => {
    if (!selectedSlot) return;
    if (!termsAccepted) {
      toast.error("Please accept the booking terms to continue.");
      return;
    }

    const missingResponse = addons.find(
      (a) =>
        a.requiresText &&
        selectedAddonIds.includes(a.id) &&
        !addonResponses[a.id]?.trim(),
    );
    if (missingResponse) {
      toast.error(
        `Please answer "${missingResponse.textLabel ?? missingResponse.name}" for ${missingResponse.name}.`,
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/storefront-appointments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          startAt: selectedSlot.startAt,
          resourceId: selectedSlot.resourceId,
          guestName,
          guestEmail,
          guestPhone: guestPhone || undefined,
          addonIds: selectedAddonIds.length ? selectedAddonIds : undefined,
          addonResponses: selectedAddonIds.length
            ? Object.fromEntries(
                selectedAddonIds
                  .filter((id) => addonResponses[id]?.trim())
                  .map((id) => [id, addonResponses[id].trim()]),
              )
            : undefined,
        }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(json?.message ?? "Unable to complete booking.");
        return;
      }

      // Submitting books the appointment outright — the backend auto-confirms
      // (payment/deposit are settled offline) and emails the guest. WhatsApp
      // is an optional follow-up channel, not the confirmation mechanism.
      const result = json?.data ?? json;
      setWhatsappUrl(result?.whatsappUrl ?? null);
      setActiveStep("done");
      clearBookingDraft();
      // This is a same-route step transition, not a navigation, so the
      // app-wide ScrollToTop (route-change only) never fires here — the
      // guest is often scrolled deep into the form by this point and
      // would otherwise land on "done" without seeing the confirmation.
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    } catch {
      toast.error("Unable to complete booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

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
