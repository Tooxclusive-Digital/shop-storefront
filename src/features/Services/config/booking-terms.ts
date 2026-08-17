/**
 * PLACEHOLDER booking terms — generic scaffolding, NOT legal copy.
 *
 * Every clause below is deliberately written as a neutral, industry-typical
 * default so the page and the confirmation email have something real to link
 * to while the merchant's actual rules are being decided. None of it has
 * been reviewed by the merchant or a lawyer.
 *
 * The bracketed spans (rendered with a visible highlight) are the values
 * that MUST be replaced before this is treated as binding:
 *   - cancellation notice period
 *   - deposit amount / refundability
 *   - late arrival grace period
 *   - no-show consequence
 *
 * Deposits and balances are handled OFFLINE (arranged directly with the
 * merchant) — the terms say so rather than implying online payment.
 */

/** Marks a value the merchant still has to supply. */
function todo(text: string) {
  return `<mark class="bg-amber-100 text-amber-900 px-1 rounded">${text}</mark>`;
}

export type BookingTermsSection = {
  heading: string;
  /** Paragraphs / lists as HTML. */
  body: string;
};

/**
 * Merchant-authored terms from the store config
 * (pages.services.bookingTerms). Mirrors ServicesPageConfigV1's
 * bookingTerms so UI can accept it without importing the whole page type.
 */
export type BookingTermsConfig = {
  html: string;
};

export function buildBookingTermsSections(
  storeName: string,
): BookingTermsSection[] {
  return [
    {
      heading: "1. About these terms",
      body: `<p>These terms apply when you book an appointment with ${storeName}. By confirming a booking you agree to the points set out below. Please read them before your appointment.</p>
<p>${todo(
        "Placeholder terms — to be reviewed and replaced with the merchant's actual booking policy.",
      )}</p>`,
    },
    {
      heading: "2. Making a booking",
      body: `<p>When you select an available time and submit your details, your appointment is confirmed for that slot and the time is reserved for you. You will receive a confirmation email containing your appointment details.</p>
<p>Availability shown online reflects genuinely open times. If a slot is no longer available, you will be asked to choose another.</p>`,
    },
    {
      heading: "3. Payment and deposits",
      body: `<p>Payment is arranged <strong>directly with ${storeName}</strong> — no payment is taken online at the time of booking.</p>
<p>Where a service requires a deposit, the amount is shown in your confirmation email. The remaining balance is settled on the day of your appointment unless agreed otherwise.</p>
<p>${todo(
        "Confirm accepted payment methods, when the deposit is due, and whether it is refundable.",
      )}</p>`,
    },
    {
      heading: "4. Changes and cancellations",
      body: `<p>If you need to change or cancel your appointment, please let us know as far in advance as possible so the time can be offered to someone else.</p>
<p>We ask for at least ${todo(
        "[X] hours'",
      )} notice to change or cancel a booking.</p>
<p>${todo(
        "Confirm the notice period and whether a late cancellation affects the deposit.",
      )}</p>`,
    },
    {
      heading: "5. Late arrival",
      body: `<p>Appointments run to a schedule. If you arrive late, we will do our best to accommodate you, but the appointment may need to be shortened or rescheduled so that later bookings are not affected.</p>
<p>Arriving more than ${todo(
        "[X] minutes",
      )} late may be treated as a missed appointment.</p>`,
    },
    {
      heading: "6. Missed appointments",
      body: `<p>If you do not attend your appointment and have not told us in advance, it is treated as a missed appointment.</p>
<p>${todo(
        "Confirm the consequence of a no-show — e.g. deposit retained, or a fee before rebooking.",
      )}</p>`,
    },
    {
      heading: "7. Changes by us",
      body: `<p>Occasionally we may need to change or cancel an appointment — for example because of illness or circumstances outside our control. If that happens we will contact you as soon as possible to rearrange at a time that suits you.</p>`,
    },
    {
      heading: "8. Your details",
      body: `<p>We collect your name, email address and (optionally) phone number in order to manage your booking and contact you about it. We do not use these details for marketing unless you have separately agreed to it.</p>`,
    },
    {
      heading: "9. Contact",
      body: `<p>If you have any questions about your booking or these terms, please get in touch with ${storeName} using the contact details on our website.</p>`,
    },
  ];
}
