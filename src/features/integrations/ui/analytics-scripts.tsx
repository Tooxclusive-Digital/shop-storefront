"use client";

import { useEffect } from "react";
import type { StorefrontAnalyticsIntegration } from "../types/analytics.types";
import { useCookieChoice } from "../lib/cookie-choice";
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
}: {
  integrations: StorefrontAnalyticsIntegration[];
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
    // Runs again with the shopper's saved answer straight after the first
    // render, when `choice` can still read as unanswered.
    for (const { tool, id, asksFirst } of connected) {
      if (!id || (asks && choice === "declined")) stopTool(tool);
      else if (!asksFirst || choice === "accepted") startTool(tool, id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choice, integrations]);

  return asks ? <CookieBanner /> : null;
}
