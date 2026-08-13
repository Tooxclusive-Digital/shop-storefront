/**
 * Local-preview-only stand-in for the real per-room categories (e.g.
 * "bedroom-bed-frames") referenced in room-pages.ts — those categories
 * don't exist in the demo catalog (a flat array with one real category
 * per product), so this maps each invented room-section categorySlug to
 * a hand-picked list of demo-catalog product slugs, purely so /rooms/*
 * previews with plausible content locally. Ignored entirely once
 * USE_DEMO_PRODUCTS is off — real mode calls listCollectionProducts()
 * against actual admin-tagged categories instead.
 */
export const LSAHOME_ROOM_DEMO_CATEGORY_SLUGS: Record<string, string[]> = {
  "bedroom-bed-frames": [
    "oakwood-platform-bed-frame",
    "upholstered-velvet-headboard",
    "minimalist-metal-bed-frame",
  ],
  "bedroom-bedding": [
    "egyptian-cotton-sheet-set",
    "belgian-linen-duvet-cover",
  ],
  "bedroom-duvets-pillows": [
    "european-goose-down-duvet",
    "down-alternative-pillows-pair",
    "sateen-pillowcase-set",
  ],
  "bedroom-protectors": [
    "waterproof-mattress-protector",
    "down-alternative-mattress-topper",
  ],
  "bathroom-towels": [
    "organic-cotton-towel-set",
    "waffle-weave-towel-set",
    "classic-bath-towel",
  ],
  "bathroom-bathrobes": ["cotton-bathrobe"],
  "bathroom-mats-rugs": ["plush-bath-mat"],
  "bathroom-accessories": ["reed-diffuser-fig-cedar", "linen-spray-white-tea"],
  "kitchen-table-linens": ["linen-table-runner"],
  "kitchen-storage": ["ceramic-vase-set", "woven-storage-basket"],
  "kitchen-fragrance": ["amber-wood-jar-candle", "sea-salt-sage-candle"],
  "living-room-throws-cushions": [
    "chunky-knit-throw-blanket",
    "weighted-comfort-blanket",
  ],
  "living-room-storage": ["woven-storage-basket", "ceramic-vase-set"],
  "living-room-fragrance": ["amber-wood-jar-candle", "reed-diffuser-fig-cedar"],
};
