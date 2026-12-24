// src/config/types/pages/Collections/collections-page.types.ts
import { PageSeoConfigV1 } from "@/config/types/seo-page.types";

export type CollectionsPageConfigV1 = {
  version: 1;

  seo?: PageSeoConfigV1 & {
    collections?: Record<string, CollectionSeoConfig>;
  };

  defaults?: {
    description?: string;
    afterContentHtml?: string;
    templates?: {
      descriptions?: Record<string, string>;
      afterContentHtml?: Record<string, string>;
    };
  };
  ui?: {
    afterContentExpandable?: boolean;
    afterContentCollapsedHeightPx?: number;
    exploreMoreColumns?: 2 | 3;
    /** A large photo now and then among the products. On unless false. */
    largePhotos?: boolean;
    /** The bed theme: colours to pick from above the products. On unless false. */
    colourRow?: boolean;
    /** The bed theme: other categories below the products. On unless false. */
    nearby?: boolean;
  };
  /** The bed theme's page of everything it sells. */
  shop?: ShopPageSettingsV1;
};

export type ShopPageSettingsV1 = {
  /** Categories at the top of the shop, by slug. Each has a section with a
   *  photo unless it is hidden. */
  departments?: Record<
    string,
    { hidden?: boolean; photo?: { src?: string; alt?: string } | null }
  >;
};

export type CollectionSeoConfig = {
  meta_title?: string;
  meta_description?: string;
  og_image?: {
    url: string;
    alt?: string;
  };
  robots?: {
    index?: boolean;
    follow?: boolean;
  };
};

export type ExploreMoreItemV1 = {
  name: string;
  href: string; // where the button goes (collection page)
  buttonLabel?: string; // defaults to "Shop now" or similar
  imageUrl?: string; // deprecated
  badge?: string; // e.g. "Best seller"
  newTab?: boolean;
};

export type ExploreMoreBlockV1 = {
  enabled: boolean;
  heading?: string; // e.g. "Explore more"
  items: ExploreMoreItemV1[]; // cards
};
