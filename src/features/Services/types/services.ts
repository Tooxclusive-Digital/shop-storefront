// Mirrors the storefront services list response shape from
// backend: src/domains/booking/services/services.service.ts `list()`.
export type ServicePricingType = "flat" | "perPerson" | "fromPrice" | "custom";

export type StorefrontService = {
  id: string;
  categoryId: string | null;
  name: string;
  slug: string;
  description: string | null;
  featuresHtml: string | null;
  pricingType: ServicePricingType;
  priceMinor: number | null;
  currency: string;
  priceSuffix: string | null;
  depositPercent: number | null;
  durationMinutes: number;
  maxPartySize: number;
  imageId: string | null;
  imageUrl: string | null;
  /** Every photo in order, the cover first. Older APIs leave it out. */
  images?: { id: string; url: string; alt: string | null }[];
  sortOrder: number;
  isActive: boolean;
  isBookableOnline: boolean;
  /** Borrowed from the theme's sample shop, until the shop opens. */
  is_sample?: boolean;
};

// Mirrors the storefront categories list response shape from
// backend: src/domains/booking/services/service-categories.service.ts `list()`.
export type StorefrontServiceCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  serviceCount: number;
};

// Mirrors the storefront addons list response shape from
// backend: src/domains/booking/services/service-addons.service.ts `list()`.
// Store-wide optional charges, not tied to a specific service.
export type StorefrontServiceAddon = {
  id: string;
  name: string;
  description: string | null;
  priceMinor: number;
  currency: string;
  sortOrder: number;
  isActive: boolean;
  requiresText: boolean;
  textLabel: string | null;
  requiresAddonId: string | null;
};
