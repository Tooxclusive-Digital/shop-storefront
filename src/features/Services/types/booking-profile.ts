// Mirrors backend: src/domains/booking/services/booking-profile.service.ts
// `getStorefrontProfile()` — who works there, when it's open, where it is.
export type StorefrontOpeningHours = {
  /** 0 = Sunday .. 6 = Saturday, as Date#getDay(). */
  dayOfWeek: number;
  /** "HH:MM", or null when closed that day. */
  open: string | null;
  close: string | null;
};

export type StorefrontTeamMember = {
  id: string;
  name: string;
  role: string | null;
  avatarUrl: string | null;
  serviceIds: string[];
};

export type StorefrontBookingLocation = {
  name: string;
  addressLine: string | null;
  city: string | null;
  region: string | null;
  postalCode: string | null;
  country: string | null;
  directions: string | null;
  /** Borrowed from the theme's sample shop. */
  is_sample?: boolean;
};

export type StorefrontBookingProfile = {
  team: StorefrontTeamMember[];
  hours: StorefrontOpeningHours[];
  location: StorefrontBookingLocation | null;
  timezone: string | null;
};
