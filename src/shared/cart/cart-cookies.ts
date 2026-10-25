/**
 * The cart session cookies, shared by every route that reads or sets
 * them. Each route used to declare its own copy, and one (checkout sync)
 * drifted to a refresh-cookie name nothing ever set.
 */
export const CART_ID_COOKIE = "sf_cart_id";
export const CART_TOKEN_COOKIE = "sf_cart_token";
export const CART_REFRESH_COOKIE = "sf_cart_refresh";

/**
 * 30 days, matching the backend's cart lifetime (CART_LIFETIME_DAYS),
 * and renewed whenever the cart loads, so a cart lasts 30 days from the
 * shopper's last visit. Without a maxAge these were session cookies, and
 * closing the browser emptied the cart.
 */
export const CART_COOKIE_MAX_AGE = 30 * 24 * 60 * 60;

export const cartCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: CART_COOKIE_MAX_AGE,
};
