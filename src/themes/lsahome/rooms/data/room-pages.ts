import type { RoomPageConfig } from "./room-pages.types";

export const LSAHOME_ROOM_PAGES: Record<string, RoomPageConfig> = {
  bedroom: {
    slug: "bedroom",
    name: "Bedroom",
    metaTitle: "Shop the Bedroom",
    metaDescription:
      "Everything you need for a restful bedroom — bed frames, bedding, and pillows curated together.",
    hero: {
      image: {
        src: "https://images.unsplash.com/photo-1615874959474-d609969a20ed?w=1600&h=1000&fit=crop&auto=format",
        alt: "Styled bedroom with platform bed frame and layered linen bedding",
      },
      hotspots: [
        { id: "bedroom-bedframe", categorySlug: "bedroom-bed-frames", xPercent: 50, yPercent: 62 },
        { id: "bedroom-duvet", categorySlug: "bedroom-bedding", xPercent: 34, yPercent: 40 },
        { id: "bedroom-pillows", categorySlug: "bedroom-duvets-pillows", xPercent: 66, yPercent: 32 },
        { id: "bedroom-protector", categorySlug: "bedroom-protectors", xPercent: 62, yPercent: 55 },
      ],
    },
    curatedSections: [
      {
        id: "bed-frames",
        title: "Bed Frames",
        subtitle: "The foundation of every restful bedroom.",
        categorySlug: "bedroom-bed-frames",
      },
      {
        id: "bedding",
        title: "Bedding",
        subtitle: "Layer in softness with premium sheets and duvets.",
        categorySlug: "bedroom-bedding",
      },
      {
        id: "duvets-pillows",
        title: "Duvets & Pillows",
        categorySlug: "bedroom-duvets-pillows",
      },
      {
        id: "protectors",
        title: "Protectors",
        categorySlug: "bedroom-protectors",
      },
    ],
    stylingTip: {
      html: "<h3>The Art of a Considered Bedroom</h3><p>A truly restful bedroom is built in layers, not purchased in a single trip — a bed frame that anchors the room, bedding that does the work of comfort, and just enough restraint to let it all breathe.</p>",
      ui: { afterContentExpandable: false },
    },
  },

  bathroom: {
    slug: "bathroom",
    name: "Bathroom",
    metaTitle: "Shop the Bathroom",
    metaDescription:
      "Elevate everyday routines with premium towels, bath mats, and robes.",
    hero: {
      image: {
        src: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1600&h=1000&fit=crop&auto=format",
        alt: "Styled bathroom with folded towels and a plush bath mat",
      },
      hotspots: [
        { id: "bathroom-towels", categorySlug: "bathroom-towels", xPercent: 28, yPercent: 45 },
        { id: "bathroom-mat", categorySlug: "bathroom-mats-rugs", xPercent: 55, yPercent: 78 },
        { id: "bathroom-robe", categorySlug: "bathroom-bathrobes", xPercent: 74, yPercent: 40 },
        { id: "bathroom-accessories", categorySlug: "bathroom-accessories", xPercent: 45, yPercent: 20 },
      ],
    },
    curatedSections: [
      {
        id: "towels",
        title: "Towels",
        categorySlug: "bathroom-towels",
      },
      {
        id: "bathrobes",
        title: "Bathrobes",
        categorySlug: "bathroom-bathrobes",
      },
      {
        id: "mats-rugs",
        title: "Mats & Rugs",
        categorySlug: "bathroom-mats-rugs",
      },
      {
        id: "accessories",
        title: "Accessories",
        categorySlug: "bathroom-accessories",
      },
    ],
    stylingTip: {
      html: "<h3>An Everyday Ritual, Elevated</h3><p>The bathroom is visited by everyone in the house, every single day — and deserves the same care as any room on display. A hotel-grade bathroom is rarely about square footage; it is about restraint.</p>",
      ui: { afterContentExpandable: false },
    },
  },

  kitchen: {
    slug: "kitchen",
    name: "Kitchen",
    metaTitle: "Shop the Kitchen",
    metaDescription:
      "Table linens and finishing touches for everyday meals and entertaining.",
    hero: {
      image: {
        src: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1600&h=1000&fit=crop&auto=format",
        alt: "Styled dining table with linen runner and ceramic vase",
      },
      hotspots: [
        { id: "kitchen-runner", categorySlug: "kitchen-table-linens", xPercent: 50, yPercent: 68 },
        { id: "kitchen-storage", categorySlug: "kitchen-storage", xPercent: 66, yPercent: 34 },
        { id: "kitchen-fragrance", categorySlug: "kitchen-fragrance", xPercent: 20, yPercent: 52 },
      ],
    },
    curatedSections: [
      {
        id: "table-linens",
        title: "Table Linens",
        categorySlug: "kitchen-table-linens",
      },
      {
        id: "storage",
        title: "Storage",
        categorySlug: "kitchen-storage",
      },
      {
        id: "fragrance",
        title: "Fragrance",
        categorySlug: "kitchen-fragrance",
      },
    ],
    stylingTip: {
      html: "<h3>A Table Set for Both Breakfast and Guests</h3><p>The best kitchens carry the same quiet confidence from a weekday breakfast to a table set for guests, without ever needing to be rearranged for the occasion — a single runner and a low, wide vase say more than a fully matched set.</p>",
      ui: { afterContentExpandable: false },
    },
  },

  "living-room": {
    slug: "living-room",
    name: "Living Room",
    metaTitle: "Shop the Living Room",
    metaDescription:
      "Warm textiles and finishing touches for the room you gather in most.",
    hero: {
      image: {
        src: "https://images.unsplash.com/photo-1567016432779-094069958ea5?w=1600&h=1000&fit=crop&auto=format",
        alt: "Styled living room with throw blanket and decorative accents",
      },
      hotspots: [
        { id: "living-throw", categorySlug: "living-room-throws-cushions", xPercent: 40, yPercent: 58 },
        { id: "living-storage", categorySlug: "living-room-storage", xPercent: 70, yPercent: 38 },
        { id: "living-fragrance", categorySlug: "living-room-fragrance", xPercent: 22, yPercent: 72 },
      ],
    },
    curatedSections: [
      {
        id: "throws-cushions",
        title: "Throws & Cushions",
        categorySlug: "living-room-throws-cushions",
      },
      {
        id: "storage",
        title: "Storage",
        categorySlug: "living-room-storage",
      },
      {
        id: "fragrance",
        title: "Fragrance",
        categorySlug: "living-room-fragrance",
      },
    ],
    stylingTip: {
      html: "<h3>The Room You Actually Live In</h3><p>Unlike a bedroom or a bathroom, the living room is rarely private — it is where the household gathers and where guests form their first impression of your home. That makes it the one space worth resisting the urge to over-style.</p>",
      ui: { afterContentExpandable: false },
    },
  },
};

export function getRoomPageConfig(slug: string): RoomPageConfig | undefined {
  return LSAHOME_ROOM_PAGES[slug];
}
