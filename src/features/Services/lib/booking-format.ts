import { formatMoneyFromMinor } from "@/shared/utils/format-money";
import type { BookingMethod } from "@/features/Services/hooks/use-booking-flow";

// Shared by the booking themes' pages and panels (Calla, Clair de Lune):
// the same words and formats, drawn each theme's way. Plain functions, so
// server pages can use them too; the timezone hook is in
// use-other-timezone.ts.

/** Whole amounts without ".00": ₦4,000, not ₦4,000.00. */
export const money = (minor: number, currency: string) =>
  formatMoneyFromMinor(minor, currency).replace(/([.,])00(?=\D*$)/, "");

// Times are the studio's, in its own timezone: a guest booking from
// another one must see the time they'll actually arrive.
export const fmtTime = (iso: string, timeZone?: string) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso));

export const fmtLongDate = (iso: string, timeZone?: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone,
  }).format(new Date(iso));

/** The hour (0–23) of a time in the studio's timezone. */
export const hourIn = (iso: string, timeZone?: string) =>
  Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone,
    }).format(new Date(iso)),
  );

/** "Lagos time", from "Africa/Lagos". */
export function zoneLabel(timeZone: string) {
  const city = timeZone.split("/").pop()?.replace(/_/g, " ");
  return city ? `${city} time` : timeZone;
}

export const METHOD_LABEL: Record<BookingMethod, string> = {
  paystack: "Pay online",
  bank_transfer: "Bank transfer",
  whatsapp: "Request on WhatsApp",
};

/** What happens after booking each way, said under the method. */
export function methodNote(method: BookingMethod | null, storeName: string) {
  if (method === "paystack") {
    return "Your time is held for 30 minutes while you pay.";
  }
  if (method === "bank_transfer") {
    return `You'll get the bank details next. Your time is held for 24 hours while you transfer, and once you send proof, until ${storeName} confirms it.`;
  }
  return `${storeName} accepts or declines your request and arranges payment with you. Your time is held for 24 hours while they reply.`;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function addDays(d: Date, n: number) {
  const next = new Date(d);
  next.setDate(next.getDate() + n);
  return next;
}
