"use client";

import type { StorefrontService } from "@/features/Services/types/services";
import type { BookingFlow } from "@/features/Services/hooks/use-booking-flow";
import {
  fmtLongDate,
  fmtTime,
  money,
} from "@/features/Services/lib/booking-format";

/** The heading once a booking is made, by how it ended up. */
export function bookingOutcomeTitle(b: BookingFlow) {
  switch (b.outcome) {
    case "paid":
      return "You're booked";
    case "received":
      return "Payment received";
    case "pending":
      return "Payment on its way";
    case "transfer":
      return "Your time is held";
    case "requested":
      return "Request sent";
    default:
      return b.hasDeposit ? "Your time is held" : "You're booked";
  }
}

/**
 * What happens next, by how the booking ended up: what was paid, what to
 * transfer and by when, or that the request is with the studio. The words
 * the booking themes share; each sets them in its own paragraph.
 */
export function BookingOutcomeText({
  b,
  service,
  storeName,
  timeZone,
}: {
  b: BookingFlow;
  service: StorefrontService;
  storeName: string;
  timeZone?: string;
}) {
  const email = <span className="text-foreground">{b.guestEmail}</span>;

  if (b.outcome === "paid") {
    return (
      <>
        You paid {money(b.chargeNowMinor, service.currency)}
        {b.chargeKind === "deposit"
          ? `; ${money(b.totalMinor - b.chargeNowMinor, service.currency)} is paid on the day`
          : ""}
        . We&apos;ve sent a confirmation to {email}.
      </>
    );
  }
  if (b.outcome === "received") {
    return (
      <>
        We have your payment, and {storeName} will confirm your booking shortly.
        They&apos;ll be in touch at {email}.
      </>
    );
  }
  if (b.outcome === "pending") {
    return (
      <>
        We&apos;re confirming your payment. You&apos;ll get an email at {email}{" "}
        as soon as it lands.
      </>
    );
  }
  if (b.outcome === "transfer" && b.transfer) {
    const t = b.transfer;
    return (
      <>
        Transfer {t.kind === "deposit" ? "your deposit of " : ""}
        {money(t.amountMinor, t.currency)}
        {t.holdExpiresAt
          ? ` by ${fmtLongDate(t.holdExpiresAt, timeZone)}, ${fmtTime(t.holdExpiresAt, timeZone)}`
          : ""}{" "}
        to keep this time. Once you&apos;ve paid, send proof and {storeName}{" "}
        will confirm your booking at {email}.
      </>
    );
  }
  if (b.outcome === "requested") {
    return (
      <>
        {storeName} will accept or decline your request. You&apos;ll get an
        email at {email} once it&apos;s confirmed.
      </>
    );
  }
  return (
    <>
      We&apos;ve sent a confirmation to {email} with the details and the booking
      terms.
      {b.hasDeposit
        ? ` A ${service.depositPercent}% deposit secures it; we'll be in touch to arrange it.`
        : ""}
    </>
  );
}

/** The confirm step's main button label, by how the guest is booking. */
export function bookButtonLabel(b: BookingFlow, currency: string) {
  if (b.isPaying) return "Waiting for payment…";
  if (b.isSubmitting) return "Booking…";
  if (!b.takesPaymentToBook) return "Confirm booking";
  if (b.bookingMethod === "paystack") {
    return `Pay ${money(b.chargeNowMinor, currency)}${
      b.chargeKind === "deposit" ? " deposit" : ""
    }`;
  }
  if (b.bookingMethod === "bank_transfer") return "Book and pay by transfer";
  return "Send booking request";
}
