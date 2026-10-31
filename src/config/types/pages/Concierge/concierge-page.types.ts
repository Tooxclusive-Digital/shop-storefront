import { PageSeoConfigV1 } from "../../seo-page.types";
import { ImageInline } from "../../image-types";

/**
 * lsahome's Concierge Service page — a white-glove styling/trade offering
 * (hospitality, short-lets, new homeowners, event stylists) sitting apart
 * from the shoppable catalogue. Config-driven like the Stores page so the
 * merchant can edit copy without a deploy.
 *
 * Every section is optional: an absent block simply doesn't render, so a
 * store can adopt this page incrementally.
 */
export type ConciergePageConfigV1 = {
  version: 1;
  /** false takes the service off the store without deleting its content:
   *  /pages/concierge-service 404s. Remove any footer links to it
   *  separately. */
  enabled?: boolean;
  seo?: PageSeoConfigV1;

  hero?: {
    eyebrow?: string;
    heading: string;
    description?: string;
    image?: ImageInline;
    /** Tailwind classes for the image scrim, so copy stays legible. */
    overlayClassName?: string;
  };

  /** "Consult · Curate · Deliver" — genuinely sequential, so numbered. */
  process?: {
    eyebrow?: string;
    heading?: string;
    subtitle?: string;
    ctaLabel?: string;
    /** Anchor or route the process CTA points at. */
    ctaHref?: string;
    steps: {
      /** Display number, e.g. "01". Order comes from the array. */
      step: string;
      title: string;
      description: string;
    }[];
  };

  audience?: {
    eyebrow?: string;
    heading?: string;
    subtitle?: string;
    /**
     * Section tint, e.g. the warm off-white the homepage's "Shop by Room"
     * uses. Applied as an inline style like the homepage category browser,
     * so it matches exactly rather than approximating with a Tailwind
     * neutral. Falls back to bg-muted when unset.
     */
    backgroundColor?: string;
    items: { title: string; description: string }[];
  };

  included?: {
    eyebrow?: string;
    heading?: string;
    items: string[];
    image?: ImageInline;
    /** Small proof badge over the image, e.g. "40+ Hotels & Short-Lets". */
    badge?: { label: string; value: string };
  };

  enquiry?: {
    /** Section tint — see audience.backgroundColor. */
    backgroundColor?: string;
    eyebrow?: string;
    heading?: string;
    subtitle?: string;
    submitLabel?: string;
    successTitle?: string;
    successMessage?: string;
    /** Options for the "I am a…" select. */
    clientTypes?: { value: string; label: string }[];
    /** Reassurance line under the submit button. */
    footnote?: string;
  };
};
