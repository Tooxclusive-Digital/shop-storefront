import type { AnnouncementV1 } from "@/config/types/announcements.types";
import type { StorefrontConfigV1 } from "@/config/types/types";

/**
 * Which of a store's announcements run, and where
 * (workspace/docs/storefront-announcements/plan.md). Pure, so the server
 * applies it to the config on every request (the layout is dynamic), and
 * the browser checks it again before opening one.
 */

/** Events an announcement sends, with its id in meta. */
export const ANNOUNCEMENT_EVENTS = {
  view: "announcement_view",
  click: "announcement_click",
  copy: "announcement_code_copy",
} as const;

/**
 * Themes that draw header.topBar themselves. The rest get the shared
 * AnnouncementBar for top bar messages from Announcements (and only for
 * those: their own bar settings were never shown, and switching them on
 * now would change stores nobody touched).
 */
export const THEMES_WITH_TOP_BAR = new Set([
  "modave",
  "venam",
  "lsahome",
  "serene-v1",
  "greysteed-v1",
  "adire",
  "balogun",
]);

/** Never interrupt someone buying, signing in or reading a policy. */
const QUIET_PREFIXES = [
  "/checkout",
  "/cart",
  "/pay",
  "/order",
  "/thank-you",
  "/account",
  "/login",
  "/register",
  "/auth",
  "/policies",
];

export function isQuietPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return QUIET_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

/** On, between its dates, and with what it needs to show. */
export function isRunning(a: AnnouncementV1, now: Date): boolean {
  if (!a.enabled) return false;
  if (a.startsAt && new Date(a.startsAt) > now) return false;
  if (a.endsAt && new Date(a.endsAt) < now) return false;
  return a.kind === "bar" ? !!a.message?.trim() : !!a.title?.trim();
}

/** Newest first: the one that started last wins. */
function newestFirst(a: AnnouncementV1, b: AnnouncementV1) {
  const at = (x: AnnouncementV1) => Date.parse(x.startsAt ?? x.createdAt) || 0;
  return at(b) - at(a);
}

export function runningAnnouncements(
  list: AnnouncementV1[] | undefined,
  now: Date,
): AnnouncementV1[] {
  return (list ?? []).filter((a) => isRunning(a, now)).sort(newestFirst);
}

/** Whether a popup belongs on this page. */
export function matchesPage(a: AnnouncementV1, pathname: string): boolean {
  const pages = a.pages ?? "all";
  if (pages === "all") return true;
  if (pages === "home") return pathname === "/";
  const slug = pathname.match(/^\/collections\/(?:hubs\/)?([^/?#]+)/)?.[1];
  return !!slug && (a.collections ?? []).includes(decodeURIComponent(slug));
}

/**
 * The config as this request should see it: only running announcements
 * (so a sale that hasn't started isn't in the page's source), and running
 * top bar messages in place of the store's usual bar.
 */
export function applyAnnouncements(
  config: StorefrontConfigV1,
  now: Date,
): StorefrontConfigV1 {
  const all = config.ui?.announcements;
  if (!all?.length) return config;

  const running = runningAnnouncements(all, now);
  const bars = running.filter((a) => a.kind === "bar");

  return {
    ...config,
    ui: { ...config.ui, announcements: running },
    ...(bars.length
      ? {
          header: {
            ...config.header,
            topBar: {
              enabled: true,
              fromAnnouncements: true,
              autoplay: {
                enabled: bars.length > 1,
                intervalMs: config.header?.topBar?.autoplay?.intervalMs,
              },
              slides: bars.map((b) => ({
                text: b.message!.trim(),
                announcementId: b.id,
                ...(b.button?.label?.trim() && b.button.href.trim()
                  ? {
                      link: {
                        label: b.button.label.trim(),
                        href: b.button.href.trim(),
                      },
                    }
                  : {}),
              })),
            },
          },
        }
      : {}),
  } as StorefrontConfigV1;
}
