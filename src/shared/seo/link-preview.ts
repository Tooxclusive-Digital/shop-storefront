/**
 * The apps that fetch a page to draw its link preview, by name. Only their
 * fetchers: an app's own browser (a shopper reading the page inside Pinterest
 * or Snapchat) says it differently, and must get the normal page.
 */
const LINK_PREVIEW_FETCHERS =
  /^WhatsApp\/|facebookexternalhit|Facebot|Twitterbot|LinkedInBot|Slackbot|Discordbot|TelegramBot|SkypeUriPreview|Pinterestbot|redditbot|vkShare|Snap URL Preview/i;

export const isLinkPreview = (userAgent: string | null) =>
  !!userAgent && LINK_PREVIEW_FETCHERS.test(userAgent);

/** The page's address, handed from the proxy to the route that trims it. */
export const SHARE_PATH_HEADER = "x-share-path";
/** On the route's own request for the page, so it isn't sent back round. */
export const SHARE_PAGE_HEADER = "x-share-page";

/** A page of the store, not a file, an API route or a share image. */
export const isSharedPage = (path: string) =>
  path.startsWith("/") &&
  !/^\/(\/|\\|api(\/|$)|_next\/|og-image)/.test(path) &&
  !/\.[a-z0-9]+$/i.test(path.split("?")[0]);

/** The page without the styling in its <head>; the rest is as it was. */
export function withoutHeadStyles(html: string) {
  const end = html.indexOf("</head>");
  if (end === -1) return html;
  return (
    html.slice(0, end).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, "") +
    html.slice(end)
  );
}
