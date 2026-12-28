"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { formatMoneyFromMinor } from "@/shared/utils/format-money";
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
import { todayISO } from "@/features/Services/lib/booking-dates";
import { usePaymentMethods } from "@/features/checkout/hooks/use-payment-methods";
import {
  usePaystackCheckout,
  type PaymentCheck,
} from "@/features/checkout/hooks/use-paystack-checkout";
import type {
  ApiBankTransfer,
  ApiPaymentMethod,
} from "@/features/checkout/types/payment-methods.type";

export type BookingStep =
  "datetime" | "details" | "addons" | "confirm" | "done";

/** How a guest secures a booking on the booking themes. */
export type BookingMethod = "paystack" | "bank_transfer" | "whatsapp";

/** A booking held for a bank transfer: what to send, where, and the payment to send proof against. */
export type BookingTransfer = {
  paymentId: string;
  kind: "deposit" | "full";
  amountMinor: number;
  currency: string;
  reference: string;
  holdExpiresAt: string | null;
  bankDetails: {
    accountName: string | null;
    accountNumber: string;
    bankName: string | null;
    instructions: string | null;
  };
  requireProof: boolean;
};

// "done" is a terminal state, not part of the numbered sequence — the
// guest never navigates back to it, so it doesn't get a step number.
// "addons" is inserted into the sequence only when the service actually
// has add-ons to offer (see `steps`) — a service with none skips straight
// from "details" to "confirm".
export const ALL_BOOKING_STEPS: BookingStep[] = [
  "datetime",
  "details",
  "addons",
  "confirm",
];

/** A linked day, when it is a real one and not in the past. */
const startDate = (day?: string) =>
  day && /^\d{4}-\d{2}-\d{2}$/.test(day) && day >= todayISO() ? day : null;

/**
 * Everything a booking takes, apart from how it looks: the steps, the
 * times for a date, who it's with, the guest's details, add-ons, the
 * resumable draft and the submit. Each theme's booking panel draws it its
 * own way (Andrea and the default theme: BookingFlow; Suku: its own).
 */
export function useBookingFlow({
  service,
  addons,
  staff = [],
  initialStaffId,
  initialDate,
  initialAt,
}: {
  service: StorefrontService;
  addons: StorefrontServiceAddon[];
  /** The people who do this service. With two or more, the guest can
   * choose who, or take anyone available. */
  staff?: StorefrontTeamMember[];
  /** Someone to start with chosen (one of `staff`). */
  initialStaffId?: string;
  /** The day to open on (YYYY-MM-DD), from a link. A past one is ignored. */
  initialDate?: string;
  /** The time to have chosen on that day (a slot's startAt), if still free. */
  initialAt?: string;
}) {
  const [activeStep, setActiveStep] = useState<BookingStep>("datetime");

  // Who: "any" books whoever is free at the chosen time.
  const showStaff = staff.length >= 2;
  const [staffId, setStaffId] = useState<string>(
    initialStaffId && staff.some((m) => m.id === initialStaffId)
      ? initialStaffId
      : "any",
  );

  // Step 1: date & time
  const linkedDate = startDate(initialDate);
  const [date, setDate] = useState(() => linkedDate ?? todayISO());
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
    /** Left out: whoever is free then. */
    resourceId?: string;
  } | null>(linkedDate && initialAt ? { startAt: initialAt } : null);
  const [hasRestored, setHasRestored] = useState(false);

  useEffect(() => {
    if (hasRestored) return;
    setHasRestored(true);

    const draft = loadBookingDraft();
    if (!draft || draft.serviceSlug !== service.slug) return;

    // Arriving with a day picked, that day wins over the saved one.
    if (!linkedDate) {
      setDate(draft.date);
      if (draft.selectedSlot) setPendingSlotRestore(draft.selectedSlot);
    }
    setGuestName(draft.guestName);
    setGuestEmail(draft.guestEmail);
    setGuestPhone(draft.guestPhone);
    setSelectedAddonIds(draft.selectedAddonIds);
    setAddonResponses(draft.addonResponses);
    toast.info("Picked up where you left off.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goToStep = (next: BookingStep) => setActiveStep(next);

  const steps =
    addons.length > 0
      ? ALL_BOOKING_STEPS
      : ALL_BOOKING_STEPS.filter((s) => s !== "addons");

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
              (!pendingSlotRestore.resourceId ||
                s.resourceId === pendingSlotRestore.resourceId),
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

  /** Terms accepted and every required add-on answer given; says what's missing. */
  const readyToSubmit = () => {
    if (!selectedSlot) return false;
    if (!termsAccepted) {
      toast.error("Please accept the booking terms to continue.");
      return false;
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
      return false;
    }
    return true;
  };

  const bookingBody = () => ({
    serviceId: service.id,
    startAt: selectedSlot?.startAt,
    resourceId: selectedSlot?.resourceId,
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
  });

  const finish = () => {
    setActiveStep("done");
    clearBookingDraft();
    // This is a same-route step transition, not a navigation, so the
    // app-wide ScrollToTop (route-change only) never fires here — the
    // guest is often scrolled deep into the form by this point and
    // would otherwise land on "done" without seeing the confirmation.
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  };

  const submitBooking = async () => {
    if (!readyToSubmit()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/storefront-appointments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingBody()),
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
      finish();
    } catch {
      toast.error("Unable to complete booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Booking on the booking themes ──────────────────────────────────
  // The ways the store has turned on for product checkout, minus cash, as
  // the backend counts them: a store with any of them never books unpaid.
  // Paying (Paystack or a transfer) needs a price; a WhatsApp request
  // doesn't.
  const { data: methodsData, isPending: methodsLoading } = usePaymentMethods();
  const storeMethods = (methodsData?.methods ?? []) as ApiPaymentMethod[];
  const transferAccount = (
    storeMethods.find((m) => m.method === "bank_transfer") as
      ApiBankTransfer | undefined
  )?.bankDetails;
  const offers = {
    paystack: storeMethods.some(
      (m) => m.method === "gateway" && m.provider === "paystack",
    ),
    bank_transfer: !!transferAccount?.accountNumber,
    whatsapp: storeMethods.some((m) => m.method === "whatsapp"),
  };
  const takesPaymentToBook =
    offers.paystack || offers.bank_transfer || offers.whatsapp;

  const chargeKind: "deposit" | "full" = service.depositPercent
    ? "deposit"
    : "full";
  // Same as the backend: a % of the service and add-ons, rounded.
  const chargeNowMinor = service.depositPercent
    ? Math.round((totalMinor * service.depositPercent) / 100)
    : totalMinor;
  const chargeable =
    service.priceMinor !== null &&
    service.pricingType !== "custom" &&
    chargeNowMinor > 0;

  const bookingMethods = (
    ["paystack", "bank_transfer", "whatsapp"] as BookingMethod[]
  ).filter((m) => offers[m] && (m === "whatsapp" || chargeable));
  const [chosenMethod, setBookingMethod] = useState<BookingMethod | null>(null);
  const bookingMethod =
    chosenMethod && bookingMethods.includes(chosenMethod)
      ? chosenMethod
      : (bookingMethods[0] ?? null);

  const [payment, setPayment] = useState<{
    attemptId: string;
    accessCode: string;
    reference: string;
    key: string;
  } | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  // How the booking ended up: paid (or the payment is on its way), held
  // for a transfer, or sent as a request.
  const [outcome, setOutcome] = useState<
    "paid" | "received" | "pending" | "transfer" | "requested" | null
  >(null);
  const [transfer, setTransfer] = useState<BookingTransfer | null>(null);
  const attemptRef = useRef<string | null>(null);

  const checkPayment = useCallback(async (): Promise<PaymentCheck> => {
    const res = await fetch(
      `/api/storefront-appointments/pay/${attemptRef.current}`,
      { cache: "no-store" },
    );
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.message ?? "Couldn't check the payment");
    return (json?.data ?? json) as PaymentCheck;
  }, []);
  const { resumeCheckout } = usePaystackCheckout(checkPayment);

  const payToBook = async () => {
    if (!readyToSubmit()) return;
    setIsPaying(true);

    try {
      // Closing the popup isn't a new booking: reopen the same payment for
      // the same booking, or the slot would be held twice.
      const body = bookingBody();
      const key = JSON.stringify(body);
      let current = payment && payment.key === key ? payment : null;

      if (!current) {
        const res = await fetch("/api/storefront-appointments/pay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...body, callbackUrl: window.location.href }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
          toast.error(json?.message ?? "Unable to start the payment.");
          setIsPaying(false);
          return;
        }
        const started = json?.data ?? json;
        current = {
          attemptId: started.attemptId,
          accessCode: started.accessCode,
          reference: started.reference,
          key,
        };
        setPayment(current);
      }

      attemptRef.current = current.attemptId;
      await resumeCheckout(current.accessCode, current.reference, {
        onSettled: (result) => {
          setIsPaying(false);
          if (result.state === "failed") {
            toast.error("The payment didn't go through. Please try again.");
            return;
          }
          setOutcome(result.state);
          finish();
        },
        onCancel: () => {
          setIsPaying(false);
          toast.info("Payment not finished. Your time is held for 30 minutes.");
        },
        onError: (message) => {
          setIsPaying(false);
          toast.error(message);
        },
      });
    } catch {
      toast.error("Unable to start the payment.");
      setIsPaying(false);
    }
  };

  /** Holds the time for a bank transfer, or sends a WhatsApp request. */
  const requestBooking = async (method: "bank_transfer" | "whatsapp") => {
    if (!readyToSubmit()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/storefront-appointments/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...bookingBody(), method }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(json?.message ?? "Unable to complete booking.");
        return;
      }

      const result = json?.data ?? json;
      if (method === "bank_transfer") {
        setTransfer(result as BookingTransfer);
        setOutcome("transfer");
      } else {
        setWhatsappUrl(result?.whatsappUrl ?? null);
        setOutcome("requested");
      }
      finish();
    } catch {
      toast.error("Unable to complete booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  /** Books the way the guest chose; instantly, for a store that doesn't take payment to book. */
  const book = () => {
    if (!takesPaymentToBook) return submitBooking();
    if (bookingMethod === "paystack") return payToBook();
    if (bookingMethod) return requestBooking(bookingMethod);
  };

  return {
    activeStep,
    setActiveStep,
    goToStep,
    steps,
    showStaff,
    staffId,
    chooseStaff,
    staffName,
    chosenFirstName,
    date,
    setDate,
    slots,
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
    selectedAddonsTotalMinor,
    totalMinor,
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
    methodsLoading,
    takesPaymentToBook,
    bookingMethods,
    bookingMethod,
    setBookingMethod,
    chargeKind,
    chargeNowMinor,
    book,
    isPaying,
    outcome,
    transfer,
  };
}

/** Everything a booking panel draws from. */
export type BookingFlow = ReturnType<typeof useBookingFlow>;
