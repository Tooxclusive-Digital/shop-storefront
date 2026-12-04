import { ImageInline } from "./image-types";

export type HeaderConfigV1 = {
  /* Promo / top bar */
  topBar?: {
    enabled: boolean;
    /** Set when running top bar messages from Announcements fill it. */
    fromAnnouncements?: boolean;
    autoplay?: {
      enabled: boolean;
      intervalMs?: number;
    };
    slides: Array<{
      text: string;
      /** The announcement it came from, for counting clicks. */
      announcementId?: string;
      link?: {
        label: string;
        href: string;
      };
    }>;
  };

  /* Main site header / nav */
  nav: {
    /**
     * V1: Centered nav with mega menus (DTC / retail) — modave
     * V2: Simple nav, corporate / B2B — modave
     * V3: Pill-button nav (active = pillClean/black, hover = pill/primary)
     *     — andrea only
     */
    enabled: boolean;
    variant: "V1" | "V2" | "V3";
    items: NavItem[];
    icons?: {
      search?: boolean;
      account?: boolean;
      wishlist?: boolean;
      cart?: boolean;
      quote?: boolean;
      /** The currency selector. On unless set to false, and only shown
       * when the store offers display currencies and the theme has a
       * slot for it (modave, venam, andrea). */
      currency?: boolean;
    };

    /**
     * Optional styling overrides for specific nav items
     * (e.g. Sales / Offers)
     */
    specialItems?: Array<{
      matchLabel: string;
      className: string;
    }>;

    mobile?: {
      extraLinks?: Array<{
        label: string;
        href: string;
        icon?: "account" | "wishlist" | "stores";
      }>;
    };
  };
};

export type NavItem =
  | {
      label: string;
      href: string;
      type: "mega";
      sections: NavSection[];
      feature?: NavFeature;
      /** Optional second (or more) feature tile — lsahome's full-width
       * mega panel shows up to two side by side; feature is used alone
       * when features is omitted. */
      features?: NavFeature[];
      /** Mobile drill-down only — a distinct, badge-styled "[Department]
       * Sale" row. Omit until a real sale collection exists; nothing
       * renders without both fields set. */
      sale?: {
        label: string;
        href: string;
        image: ImageInline;
      };
    }
  | {
      label: string;
      href: string;
      type?: undefined;
      /**
       * Renders a vertical rule immediately before this item, separating it
       * from the department links. For a nav entry that isn't a product
       * category (e.g. a service) so it doesn't read as another department.
       */
      dividerBefore?: boolean;
      /**
       * Small inline icon before the label, from the fixed set a theme's
       * desktop nav actually renders (see NAV_ICON_NAME below) — not an
       * arbitrary icon name, so a typo in config fails at compile time
       * rather than silently rendering no icon.
       */
      icon?: NavIconName;
    };

/** The lucide-react icons a nav item can reference by name. Kept as an
 * explicit allowlist rather than any lucide export — a nav config typo
 * ("Flame2" instead of "Flame") should fail to compile, not silently
 * render nothing. */
export type NavIconName = "flame" | "tag" | "percent" | "sparkles" | "gift";

export type NavSectionItem = {
  label: string;
  href: string;
  badge?: string;
  description?: string;
  /** Mobile drill-down row thumbnail — falls back to the parent
   * department's feature image when omitted. */
  image?: ImageInline;
};

export type NavSection = {
  title: string;
  href?: string;
  items: NavSectionItem[];
};

export type NavFeature = {
  label: string;
  href: string;
  image: ImageInline;
  description?: string;
};
