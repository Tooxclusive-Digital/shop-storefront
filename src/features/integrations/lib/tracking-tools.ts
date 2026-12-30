/* eslint-disable @typescript-eslint/no-explicit-any, prefer-rest-params */
// The merchant's own Google Analytics and Meta Pixel: starting them, and
// holding what is sent to them until they may start.

export type TrackingTool = "ga4" | "meta_pixel";

declare global {
  interface Window {
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
    fbq?: any;
    _fbq?: any;
  }
}

/** waiting: not known yet, or the shopper hasn't answered the banner. */
type Tool = { state: "waiting" | "on" | "off"; queue: (() => void)[] };

const tools: Record<TrackingTool, Tool> = {
  ga4: { state: "waiting", queue: [] },
  meta_pixel: { state: "waiting", queue: [] },
};

/** Far more than a page sends; only stops a long unanswered visit growing. */
const MAX_QUEUED = 50;

/**
 * Sends something to a tool: now if it's running, once it starts if it may
 * still, and never if the store doesn't use it or the shopper declined.
 */
export function sendTo(tool: TrackingTool, send: () => void) {
  if (typeof window === "undefined") return;
  const t = tools[tool];
  if (t.state === "off") return;
  if (t.state === "waiting") {
    if (t.queue.length < MAX_QUEUED) t.queue.push(send);
    return;
  }
  try {
    send();
  } catch {
    // tracking must never break the shopping flow
  }
}

/** The store doesn't use it, or the shopper declined. */
export function stopTool(tool: TrackingTool) {
  // One already running stays until the page is loaded again: its script
  // can't be taken back out.
  if (tools[tool].state === "on") return;
  tools[tool] = { state: "off", queue: [] };
}

export function startTool(tool: TrackingTool, id: string) {
  const t = tools[tool];
  if (t.state === "on") return;

  if (tool === "ga4") startGoogleAnalytics(id);
  else startMetaPixel(id);

  const queued = t.queue;
  tools[tool] = { state: "on", queue: [] };
  queued.forEach((send) => sendTo(tool, send));
}

function loadScript(src: string) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function startGoogleAnalytics(measurementId: string) {
  window.dataLayer = window.dataLayer || [];
  // Google reads commands only from an Arguments object, not an array.
  window.gtag = function gtag() {
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", measurementId, { anonymize_ip: true });
  loadScript(
    `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`,
  );
}

/** Meta's standard snippet: calls queue on fbq until its script has loaded. */
function startMetaPixel(pixelId: string) {
  if (!window.fbq) {
    const fbq: any = function () {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
      else fbq.queue.push(arguments);
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = window._fbq || fbq;
    loadScript("https://connect.facebook.net/en_US/fbevents.js");
  }
  window.fbq("init", pixelId);
  window.fbq("track", "PageView");
}
