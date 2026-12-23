/** Whether a menu link or category is the shop's sale, which shows in red. */
export const isSaleName = (name?: string | null) =>
  /^(sales?|on sale|deals?|offers?|clearance)$/i.test((name ?? "").trim());

/**
 * The address of a real logo, or null. The settings every new shop starts
 * from carry a grey "Logo" placeholder; the shop's name in its own heading
 * font looks better than that.
 */
export const realLogo = (url?: string | null) =>
  url && !url.includes("placehold.co") ? url : null;
