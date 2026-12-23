/** Whether a menu link or category is the shop's sale, which shows in red. */
export const isSaleName = (name?: string | null) =>
  /^(sales?|on sale|deals?|offers?|clearance)$/i.test((name ?? "").trim());

/**
 * The address of a real picture, or null. The settings every new shop starts
 * from carry grey placeholders for the logo and the first photo.
 */
export const realPicture = (url?: string | null) =>
  url && !url.includes("placehold.co") ? url : null;

/** The logo, unless it is a placeholder: the shop's name in its own heading
 *  font looks better than that. */
export const realLogo = realPicture;
