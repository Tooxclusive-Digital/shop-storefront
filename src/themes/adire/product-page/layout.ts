/**
 * The product and bundle pages' two halves: photos to the edge of the
 * screen, then a column that ends where the rest of the site does.
 */
export const splitColumns =
  "lg:grid lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] lg:items-start lg:gap-x-14 lg:pr-[max(3rem,calc((100vw-100rem)/2+3rem))]";

/** The second half. It stays in view while longer photos scroll past. */
export const buyColumn =
  "px-4 pt-4 text-[16px] md:px-8 lg:sticky lg:top-32 lg:px-0 lg:pt-8 lg:text-[17px]";
