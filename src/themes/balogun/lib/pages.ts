/** Checkout and payment links keep the plain header: nothing to wander to. */
export const isCheckoutPath = (pathname: string | null) =>
  !!pathname &&
  (pathname.startsWith("/checkout") || pathname.startsWith("/pay"));

/** One product or set. Its own bar takes the bottom of a phone's screen. */
export const isProductPath = (pathname: string | null) =>
  !!pathname && /^\/products\/[^/]+/.test(pathname);

/** The category a page is about, from its address. */
export const categoryOfPath = (pathname: string | null) =>
  pathname?.match(/^\/collections\/(?:hubs\/)?([^/?#]+)/)?.[1] ?? null;
