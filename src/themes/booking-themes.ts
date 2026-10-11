/**
 * The booking themes: their homepage is built around services, they take
 * payment to book, and they have team, gallery and contact pages. Keep in
 * sync with the backend's PAY_TO_BOOK_THEME_KEYS (booking-payment-mode.ts)
 * and the admin's BOOKING_THEME_KEYS (Andrea, Emilia's own, is not one).
 */
export const BOOKING_THEME_KEYS = ["calla", "clair"] as const;

export function isBookingTheme(themeKey: string | null | undefined) {
  return (BOOKING_THEME_KEYS as readonly string[]).includes(themeKey ?? "");
}
