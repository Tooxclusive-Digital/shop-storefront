export interface RoomHotspot {
  id: string;
  /** Real backend category slug (e.g. "bedroom-bed-frames") — the pin
   * shows whichever product is first in that category's live results, so
   * adding/swapping the featured product is an admin task (reorder or
   * tag a product into the category), not a code change. Same category
   * pool as the matching curatedSection below it. */
  categorySlug: string;
  /** 0-100, hand-eyeballed against the hero image */
  xPercent: number;
  yPercent: number;
}

export interface RoomHero {
  image: { src: string; alt: string };
  hotspots: RoomHotspot[];
}

export interface RoomCuratedSection {
  id: string;
  /** Room-specific framing label, e.g. "Storage Solutions" */
  title: string;
  subtitle?: string;
  /** Real backend category slug (e.g. "bedroom-bed-frames") — products are
   * tagged into this category (in addition to their real merchandising
   * category) via admin, and the section fetches live via
   * listCollectionProducts(). Not hand-picked slugs — adding/removing a
   * product from a room is an admin task, not a code change. */
  categorySlug: string;
}

export interface RoomStylingTip {
  /** Passed straight into CategoryAfterContent's html prop */
  html: string;
  ui?: { afterContentExpandable?: boolean; afterContentCollapsedHeightPx?: number };
}

export interface RoomPageConfig {
  slug: string;
  name: string;
  metaTitle?: string;
  metaDescription?: string;
  hero: RoomHero;
  curatedSections: RoomCuratedSection[];
  stylingTip?: RoomStylingTip;
}
