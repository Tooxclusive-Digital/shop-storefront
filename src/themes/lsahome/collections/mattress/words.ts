import type {
  MattressHubV1,
  MattressRangeV1,
} from "@/config/types/pages/Product/mattress-page.types";

/**
 * What the mattresses' category page says until the shop writes its own.
 * The customiser shows the same words (mattress-hub-words.ts there), so
 * change both.
 */
export const HUB_WORDS = {
  category: "mattress",
  text: "Quality mattresses designed for comfort and support.",
  room: {
    title: "Will it fit your room?",
    text: "Put in your room and pick a size. Everything is drawn to scale, and the prices above follow it.",
  },
  insideTitle: "What’s inside, and who it’s for",
  extrasTitle: "Finish your {size} bed",
  extras: [
    {
      slug: "waterproof-mattress-protector-2",
      text: "Quilted cotton that keeps out spills, dust mites and allergens. Fits up to 15 inches deep.",
      image: {
        src: "/images/lsahome/bed/cut-protector.webp",
        alt: "A quilted white mattress protector, folded, with its green label",
      },
    },
    {
      slug: "memory-foam-topper",
      text: "Three inches of memory foam with cool gel beads, and a cover you can wash.",
      image: {
        src: "/images/lsahome/bed/tile-topper.webp",
        alt: "A memory foam topper strapped onto a mattress",
      },
    },
    {
      slug: "down-alternative-mattress-topper-2",
      text: "Soft hollow fibre, two and a half inches deep, held on by straps on all sides.",
    },
  ],
  more: [
    {
      label: "Bed Linen",
      collection: "bed-linen",
      image: {
        src: "/images/lsahome/bed/tile-bed-linen.webp",
        alt: "A plum bedding set, folded and stacked",
      },
    },
    {
      label: "Pillows",
      collection: "pillows",
      image: {
        src: "/images/lsahome/bed/cut-pillows.webp",
        alt: "Two white pillows with green labels",
      },
    },
    {
      label: "Duvets",
      collection: "duvets",
      image: {
        src: "/images/lsahome/bed/cut-duvet.webp",
        alt: "A white duvet, rolled",
      },
    },
    {
      label: "Throw Blankets",
      collection: "throw-blanket",
      image: {
        src: "/images/lsahome/bed/stack-throws.webp",
        alt: "Three folded throws in a stack",
      },
    },
  ],
} satisfies Omit<MattressHubV1, "more"> & {
  more: NonNullable<MattressHubV1["more"]>["links"];
};

/** The shop's words, and the theme's wherever it has left one empty. */
export function hubWords(range?: MattressRangeV1) {
  const own = range?.hub ?? {};
  const say = (text: string | undefined, usual: string) =>
    text?.trim() || usual;
  return {
    enabled: own.enabled !== false,
    category: say(own.category, HUB_WORDS.category),
    text: say(own.text, HUB_WORDS.text),
    room: {
      title: say(own.room?.title, HUB_WORDS.room.title),
      text: say(own.room?.text, HUB_WORDS.room.text),
    },
    insideTitle: say(own.insideTitle, HUB_WORDS.insideTitle),
    extrasTitle: say(own.extrasTitle, HUB_WORDS.extrasTitle),
    extras: (own.extras ?? HUB_WORDS.extras) as NonNullable<
      MattressHubV1["extras"]
    >,
    /** Empty for "More in" and the category it sits in. */
    moreTitle: own.more?.title?.trim() ?? "",
    more: own.more?.links ?? HUB_WORDS.more,
  };
}

export type HubWords = ReturnType<typeof hubWords>;
