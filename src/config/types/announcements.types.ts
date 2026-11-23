/**
 * A merchant's announcement (workspace/docs/storefront-announcements/plan.md):
 * an offer popup, an email sign-up popup or a top bar message, with dates.
 * Set in the admin customiser and saved as `ui.announcements`; the backend's
 * announcements.schema.ts is the shape's authority.
 */
export type AnnouncementV1 = {
  id: string;
  kind: "offer" | "emails" | "bar";
  enabled: boolean;
  title?: string;
  /** The popup's text, or the bar's line. */
  message?: string;
  image?: { src: string; alt?: string };
  /** The popup's button, or the bar's link. */
  button?: { label: string; href: string };
  discountCode?: { id: string; code: string };
  startsAt?: string | null;
  endsAt?: string | null;
  pages?: "all" | "home" | "collections";
  /** Collection slugs, when `pages` is "collections". */
  collections?: string[];
  createdAt: string;
};
