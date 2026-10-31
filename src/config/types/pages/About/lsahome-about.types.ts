import { PageSeoConfigV1 } from "../../seo-page.types";

/**
 * lsahome's own About page, laid out like the store's Shopify page: a large
 * photo, an intro, the founders' note, the brand story, an "Our Approach"
 * banner, a newsletter sign-up and the latest blog posts.
 *
 * Lives at pages.about like any store's About page; `theme: "lsahome"`
 * tells /about-us to render it with lsahome's components rather than the
 * shared About sections. Every section is optional and renders only when
 * present.
 */
export type LsahomeAboutPageConfigV1 = {
  version: 1;
  theme: "lsahome";
  seo?: PageSeoConfigV1;
  sections: LsahomeAboutSectionV1[];
};

type AboutImage = { src: string; alt?: string };

export type LsahomeAboutSectionV1 =
  /** A full-width photo with nothing over it. */
  | { type: "image"; enabled?: boolean; image: AboutImage }
  /** A centred statement: `lead` in bold, then `text`. */
  | { type: "intro"; enabled?: boolean; lead: string; text?: string }
  /** Text beside a photo: the founders' note, the brand story. */
  | {
      type: "story";
      enabled?: boolean;
      image: AboutImage;
      imagePosition?: "left" | "right";
      eyebrow?: string;
      title: string;
      paragraphs: string[];
      /** Signed off under the text, e.g. "Lolade & Seun". */
      signature?: string;
      cta?: { label: string; href: string };
    }
  /** A full-width photo with a title and paragraph over it. */
  | {
      type: "banner";
      enabled?: boolean;
      image: AboutImage;
      title: string;
      text: string;
    }
  /** A photo beside a newsletter sign-up. */
  | {
      type: "newsletter";
      enabled?: boolean;
      image: AboutImage;
      title: string;
      placeholder?: string;
      buttonLabel?: string;
      privacyHref?: string;
    }
  /** The store's newest blog posts. */
  | {
      type: "latestPosts";
      enabled?: boolean;
      title: string;
      ctaLabel?: string;
      ctaHref?: string;
      columns?: 2 | 3;
    };
