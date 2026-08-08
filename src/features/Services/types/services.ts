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
  sortOrder: number;
  isActive: boolean;
  isBookableOnline: boolean;
};
