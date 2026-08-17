import { PageSeoConfigV1 } from "../../seo-page.types";
import { ServicesPageSectionV1 } from "./services-sections.types";

export type ServicesPageConfigV1 = {
  version: 1;
  seo?: PageSeoConfigV1;
  sections: ServicesPageSectionV1[];

  /**
   * Booking terms & conditions — shown as a modal from the booking flow's
   * consent checkbox, and as a standalone page at /pages/booking-tos
   * (which the confirmation email links to).
   *
   * Authored as a single HTML string so the merchant can edit it in one
   * rich-text field from the admin, rather than needing a structured
   * section-by-section editor. Rendered with dangerouslySetInnerHTML, so
   * the admin must sanitize on save — treat this as trusted-author HTML.
   *
   * When absent, the booking flow falls back to generic placeholder terms
   * (see features/Services/config/booking-terms.ts) so the consent link
   * always has something to open.
   */
  bookingTerms?: {
    /**
     * The terms themselves, as one HTML blob — the only merchant-editable
     * part. Page/modal chrome (the "Booking Terms & Conditions" heading and
     * the "How appointments with <store> are booked…" subtitle) is NOT
     * configurable: the subtitle interpolates store.name so it stays correct
     * per store without the merchant having to retype their own name.
     *
     * Use the `{{storeName}}` token anywhere the merchant's name should
     * appear in the body — it's substituted with store.name at render time.
     * Never hardcode a name here: this config is the starting point other
     * merchants on the theme copy, and a literal name would follow them
     * into their own terms.
     */
    html: string;
  };
};
