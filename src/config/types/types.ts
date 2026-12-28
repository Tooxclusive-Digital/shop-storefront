import type { GuidesPageConfigV1 } from "./pages/Guides/guides.types";
import type { PoliciesPageConfigV1 } from "./pages/Policies/policies.types";
import type { NewsletterPopupConfigV1 } from "./pages/Newsletter/newsletter-popup.types";
import type { AnnouncementV1 } from "./announcements.types";
import { FooterConfigV1 } from "./footer.types";
import { HeaderConfigV1 } from "./header-types";
import { AboutPageConfigV1 } from "./pages/About/about-page.types";
import { LsahomeAboutPageConfigV1 } from "./pages/About/lsahome-about.types";
import { AccountPageConfigV1 } from "./pages/Account/account-page.types";
import { BlogPageConfigV1 } from "./pages/Blog/blog-page.types";
import { CataloguePageConfigV1 } from "./pages/Catalogue/catalogue-page.types";
import { CollectionsPageConfigV1 } from "./pages/Collections/collections-page.types";
import { ContactPageConfigV1 } from "./pages/Contact/contact-page.types";
import {
  ProductPageConfigV1,
  ProductPageExtrasV1,
} from "./pages/Product/product-page.types";
import { HomePageConfigV1 } from "./pages/Home/home-page.types";
import { ServicesPageConfigV1 } from "./pages/Services/services-page.types";
import { StoresPageConfigV1 } from "./pages/Stores/stores-page.types";
import { ConciergePageConfigV1 } from "./pages/Concierge/concierge-page.types";
import { MonogramPageConfigV1 } from "./pages/Monogram/monogram-page.types";
import { TestimonialsPageConfigV1 } from "./pages/Testimonials/testimonials-page.types";
import { SeoConfigV1 } from "./seo.types";
import { ThemeConfigV1 } from "./theme-types";

export type StorefrontConfigV1 = {
  version: 1;
  /* ---------------------------------- */
  /* Store identity                      */
  /* ---------------------------------- */

  store: {
    id: string;
    name: string;
    locale?: string;
    currency?: {
      code: string;
      locale: string;
      fractionDigits: number;
    };
    /** Currencies shoppers can view prices in, each with its rate from
     * the store's currency (margin included). Absent when the store
     * offers none. Display only — see features/display-currency. */
    displayCurrencies?: Array<{ code: string; rate: number }>;
    ratesUpdatedAt?: string;
  };

  /* ---------------------------------- */
  /* Theme                               */
  /* ---------------------------------- */
  theme?: ThemeConfigV1;

  /* ---------------------------------- */
  /* SEO                                 */
  /* ---------------------------------- */
  seo?: SeoConfigV1;
  ui?: {
    systemPage?: {
      kind: "store-not-found" | "maintenance";
      title?: string;
      description?: string;
      image?: {
        src: string;
        alt?: string;
      };
    };
    quickView?: {
      enabled?: boolean;
      detailsVariant?: "V1" | "V2";
    };
    pricing?: {
      showPriceInDetails?: "always" | "loggedInOnly" | "never"; // default "always"
      priceRange?: boolean;
    };
    product?: {
      galleryVariant?: "V1" | "V2" | "V3"; // default "V1"
      productDetails?: {
        context?: "CART" | "QUOTE"; // optional if you have a default
        variant?: "V1" | "V2"; // grows later
        showInfoSections?: boolean;
      };
      recommendations?: {
        variant?: "STACKED" | "TABBED"; // default STACKED
        defaultTab?: "recent" | "collection";
      };
      showWishlistButton?: boolean;
      productCardVariant?: "DEFAULT" | "HOVER_ACTIONS";
      /** What the shop adds to its product pages (Adire and Balogun). */
      page?: ProductPageExtrasV1;
    };
    account?: {
      headerNav: {
        showRewardIcon?: boolean;
        showWishlistIcon?: boolean;
        showOurStoresIcon?: boolean;
        /** Balogun: a short line in the header, "Deliver to Lagos". */
        place?: { text?: string; href?: string };
        /** Balogun: false when the logo already shows on the shop's own
         *  colour, and needs no light plate behind it. */
        logoPlate?: boolean;
      };
    };
    headerMenu?: {
      shop?: boolean;
      blog?: boolean;
      about?: boolean;
      contact?: boolean;
    };
    /** Offer and email popups and top bar messages. By the time a page
     * renders, only the running ones (applyAnnouncements). */
    announcements?: AnnouncementV1[];
  };

  /* ---------------------------------- */
  /* Pages & Layout                     */
  /* ---------------------------------- */

  header: HeaderConfigV1;
  footer?: FooterConfigV1;
  pages?: {
    home?: HomePageConfigV1;
    about?: AboutPageConfigV1 | LsahomeAboutPageConfigV1;
    contact?: ContactPageConfigV1;
    catalogue?: CataloguePageConfigV1;
    blog?: BlogPageConfigV1;
    account?: AccountPageConfigV1;
    collections?: CollectionsPageConfigV1;
    testimonials?: TestimonialsPageConfigV1;
    services?: ServicesPageConfigV1;
    stores?: StoresPageConfigV1;
    concierge?: ConciergePageConfigV1;
    monogram?: MonogramPageConfigV1;
    guides?: GuidesPageConfigV1;
    policies?: PoliciesPageConfigV1;
    newsletterPopup?: NewsletterPopupConfigV1;
    /** Extra per-product sections, keyed by slug. */
    product?: ProductPageConfigV1;
  };

  /* ---------------------------------- */
  /* Resolution metadata (server-attached) */
  /* ---------------------------------- */
  meta?: {
    storeId?: string;
    primaryDomain?: string | null;
    /** Key of the active theme preset — selects the component set in src/themes/registry.ts. */
    themeKey?: string | null;
    /** Whether the store has any active product (absent from older backends). */
    hasProducts?: boolean;
    /** The Reviews plugin: false hides stars, reviews and the review form. */
    reviews?: boolean;
    /** The merchant took the shop offline. */
    paused?: boolean;
    /** The merchant's private preview. */
    preview?: boolean;
    /** Never published: visitors can look around, but not buy or book. */
    unopened?: boolean;
    /** Showing the theme's sample shop, each item marked unless it's a demo. */
    samples?: "marked" | "demo";
  };
};
