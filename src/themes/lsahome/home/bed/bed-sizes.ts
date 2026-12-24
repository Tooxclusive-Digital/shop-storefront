import { normOption } from "@/features/Products/lib/variant-options";

/** Width and length in cm, and roughly in feet as shoppers ask for them. */
export const BED_SIZES = [
  { name: "Twin", width: 91, length: 190, feet: "3 × 6 ft" },
  { name: "Full", width: 122, length: 190, feet: "4 × 6 ft" },
  { name: "Queen", width: 152, length: 190, feet: "5 × 6 ft" },
  { name: "King", width: 183, length: 190, feet: "6 × 6 ft" },
  { name: "Cal King", width: 213, length: 190, feet: "7 × 6 ft" },
  { name: "Grand King", width: 213, length: 213, feet: "7 × 7 ft" },
] as const;

export type BedSize = (typeof BED_SIZES)[number];

/**
 * A size as products spell it: "Cal-King", "cal king" and "Cal King" are
 * one, and a duvet's "Grand" is the Grand King.
 */
export const sizeKey = (size?: string | null) => {
  const key = normOption(size).replace(/[^a-z0-9]/g, "");
  return key === "grand" ? "grandking" : key;
};
