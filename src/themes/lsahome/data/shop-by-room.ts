import type { CategoryBrowserSectionV1 } from "@/config/types/pages/Home/home-sections.types";

/**
 * Shared "Shop by Room" config — used on the homepage and as a cross-sell
 * section at the bottom of single collection pages. Kept as one module so
 * both surfaces stay in sync; edit here rather than duplicating the tile
 * data inline in lsahome.json's homepage sections.
 */
export const LSAHOME_SHOP_BY_ROOM: CategoryBrowserSectionV1 = {
  type: "categoryBrowserSection",
  enabled: true,
  eyebrow: "Curated for Every Space",
  title: "Shop by Room",
  layout: { columns: 3 },
  items: [
    {
      id: "bedroom",
      name: "Bedroom",
      href: "/rooms/bedroom",
      image: {
        src: "https://images.unsplash.com/photo-1615874959474-d609969a20ed?w=600&h=800&fit=crop&auto=format",
        alt: "Bedroom",
      },
    },
    {
      id: "bathroom",
      name: "Bathroom",
      href: "/rooms/bathroom",
      image: {
        src: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&h=800&fit=crop&auto=format",
        alt: "Bathroom",
      },
    },
    {
      id: "kitchen",
      name: "Kitchen",
      href: "/rooms/kitchen",
      image: {
        src: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&h=800&fit=crop&auto=format",
        alt: "Kitchen",
      },
    },
    {
      id: "living-room",
      name: "Living Room",
      href: "/rooms/living-room",
      image: {
        src: "https://images.unsplash.com/photo-1567016432779-094069958ea5?w=600&h=800&fit=crop&auto=format",
        alt: "Living room",
      },
    },
  ],
};

/**
 * Shorter-tile variant for reuse as a cross-sell strip at the bottom of a
 * single collection page — the homepage's tall 3:4 tiles read too big
 * there. Same rooms/links, wider crop images and a shorter aspect ratio.
 */
export const LSAHOME_SHOP_BY_ROOM_COMPACT: CategoryBrowserSectionV1 = {
  ...LSAHOME_SHOP_BY_ROOM,
  layout: {
    columns: 3,
    // 21:9 rather than 16:9 — as a cross-sell strip below the products
    // this only needs to be recognisable, not browsed.
    aspectRatioClassName: "aspect-[21/9]",
    paddingClassName: "pt-4 pb-4 md:pt-5 md:pb-5",
    scrollableOnMobile: true,
    labelClassName: "text-sm md:text-base",
    // Below the collection page's own h1 (text-2xl md:text-3xl). The
    // homepage default is md:text-5xl, which made this cross-sell strip
    // shout louder than the page it sits on.
    headingClassName: "text-lg md:text-xl",
  },
  items: [
    {
      id: "bedroom",
      name: "Bedroom",
      href: "/rooms/bedroom",
      image: {
        src: "https://images.unsplash.com/photo-1615874959474-d609969a20ed?w=800&h=450&fit=crop&auto=format",
        alt: "Bedroom",
      },
    },
    {
      id: "bathroom",
      name: "Bathroom",
      href: "/rooms/bathroom",
      image: {
        src: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&h=450&fit=crop&auto=format",
        alt: "Bathroom",
      },
    },
    {
      id: "kitchen",
      name: "Kitchen",
      href: "/rooms/kitchen",
      image: {
        src: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&h=450&fit=crop&auto=format",
        alt: "Kitchen",
      },
    },
    {
      id: "living-room",
      name: "Living Room",
      href: "/rooms/living-room",
      image: {
        src: "https://images.unsplash.com/photo-1567016432779-094069958ea5?w=800&h=450&fit=crop&auto=format",
        alt: "Living room",
      },
    },
  ],
};
