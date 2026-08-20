/**
 * The newsletter popup.
 *
 * Separate from footer.newsletter on purpose: a store may want the
 * footer form without the interruption, and the popup's copy is doing a
 * different job — it has to justify itself in the moment.
 */
export type NewsletterPopupConfigV1 = {
  /** Off unless explicitly enabled — an interruption should be opt-in. */
  enabled?: boolean;

  eyebrow?: string;
  title?: string;
  description?: string;
  placeholder?: string;
  ctaLabel?: string;
  /** Wording of the decline action. */
  dismissLabel?: string;
  /** Small print under the form, e.g. an unsubscribe note. */
  footnote?: string;

  image?: { src: string; alt?: string };

  /** Fraction of the page scrolled before it may open. Default 0.5. */
  scrollThreshold?: number;
};
