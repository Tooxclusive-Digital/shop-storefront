/* eslint-disable @typescript-eslint/no-explicit-any */
import { sendTo } from "../lib/tracking-tools";

/** An event only Google Analytics gets. Shopping steps go through
 * lib/shop-events.ts, which tells Meta as well. */
export function gaEvent(name: string, params?: Record<string, any>) {
  sendTo("ga4", () => window.gtag?.("event", name, params));
}
