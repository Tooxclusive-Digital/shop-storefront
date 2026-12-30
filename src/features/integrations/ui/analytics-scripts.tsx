"use client";

import { useEffect } from "react";
import type { StorefrontAnalyticsIntegration } from "../types/analytics.types";
import { readCookieChoice, useCookieChoice } from "../lib/cookie-choice";
import { startTool, stopTool, type TrackingTool } from "../lib/tracking-tools";
import { CookieBanner } from "./cookie-banner";

/** Where each tool keeps its id. */
const ID_FIELD: Record<TrackingTool, string> = {
  ga4: "measurementId",
  meta_pixel: "pixelId",
};
const TOOLS = Object.keys(ID_FIELD) as TrackingTool[];

/**
 * Starts the merchant's Google Analytics and Meta Pixel. One with "Ask
 * customers first" on waits for the shopper to accept the cookie banner,
 * which only shows when there is such a tool. Declining stops them all.
 */
export default function AnalyticsScripts({
  integrations,
  privacyHref,
}: {
  integrations: StorefrontAnalyticsIntegration[];
  /** The store's privacy policy, when it has one. */
  privacyHref?: string;
}) {
  const choice = useCookieChoice();

  const connected = TOOLS.map((tool) => {
    const row = integrations.find(
      (x) => x.provider === tool && (x.enabled ?? true),
    );
    const id = String(row?.publicConfig?.[ID_FIELD[tool]] ?? "").trim();
    // An answer that doesn't say counts as asking first.
    return { tool, id, asksFirst: row?.requiresConsent ?? true };
  });
  const asks = connected.some((c) => c.id && c.asksFirst);

  useEffect(() => {
    // Read afresh: on the first render `choice` is always null, saved
    // answer or not, and a tool that doesn't ask would start for someone
    // who has declined.
    const answer = readCookieChoice();
    for (const { tool, id, asksFirst } of connected) {
      if (!id || (asks && answer === "declined")) stopTool(tool);
      else if (!asksFirst || answer === "accepted") startTool(tool, id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choice, integrations]);

  return asks ? <CookieBanner privacyHref={privacyHref} /> : null;
}
