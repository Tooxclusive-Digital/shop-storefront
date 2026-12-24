/**
 * A page of its own for a mattress, in place of the ordinary product
 * page. The long words (layers, zones, reasons, questions) stay in the
 * product's `sections`, where they have always been; this adds what a
 * page built around them needs.
 */
export type MattressPageV1 = {
  /** Off puts the ordinary product page back. */
  enabled?: boolean;
  /** What the shop calls it for short: "Signature". */
  name: string;
  /** "light" opens on sand with the bed standing in it, "dark" on deep
   *  green with the photo to the edge of the screen. */
  look?: "light" | "dark";
  /** The line under the name. */
  text?: string;
  hero: { src: string; alt?: string };
  /** A close-up for the top of its column where mattresses are compared. */
  closeUp?: { src: string; alt?: string };
  feel: {
    /** Where it sits on the scale. */
    firmness: MattressFirmness;
    /** How far a ball sinks into the drawing, 0 to 1. */
    sink: number;
    text: string;
  };
  /** The picture of its layers, and where each layer's number goes on it,
   *  in the order the layers are listed. */
  layers?: {
    image: { src: string; alt?: string; width: number; height: number };
    /** In percent of the picture. */
    dots: { x: number; y: number }[];
    /** How many of the layers are in each zone, from the top. */
    zones?: number[];
  };
  /** Shown larger, the first the largest. */
  photos?: { src: string; alt?: string }[];
  /** How the top is stitched, for the drawing beside the sizes. */
  quilting?: "tufts" | "waves";
  /** What sets it apart. Another mattress is compared line by line, so
   *  each uses the same labels. */
  facts?: { label: string; value: string }[];
  /** The rows under the sizes: what's inside, warranty, delivery. */
  specs?: { label: string; value: string }[];
};

export type MattressFirmness = "Soft" | "Medium" | "Medium firm" | "Firm";

/** What every mattress page shares. */
export type MattressRangeV1 = {
  /** Every size, in the order they are listed, under the names the
   *  products use. */
  sizes: { name: string; width: number; length: number; feet: string }[];
  compare?: {
    /** Over the needs: "What matters most to you?" */
    question?: string;
    /** Each points at a mattress by its product's slug. One with no slug
     *  points at whichever costs less. */
    needs?: { label: string; slug?: string; text?: string }[];
    /** What is no different between them. */
    same?: string;
  };
  /** Over the shop's own addresses, from the Our Stores page. */
  storesTitle?: string;
};
