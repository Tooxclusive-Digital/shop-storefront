"use client";

import * as React from "react";
import dynamic from "next/dynamic";

/**
 * Loads a theme's browser code only on the shops that use the theme.
 *
 * Every theme that registry.ts or the product facades import directly ends
 * up in every shop's JavaScript, whichever theme the shop runs. A theme
 * listed here is a separate download instead: the layout wraps the page in
 * ThemeClient, which fetches it once and hands its components down.
 *
 * It is still rendered on the server, and it sits above the whole page, so
 * nothing below it ever waits for a download: no flash, no extra loading
 * state, on the first visit or when moving between pages.
 *
 * The keys must match the theme's entry in registry.ts.
 */
const ON_DEMAND: Record<
  string,
  React.ComponentType<{ children: React.ReactNode }>
> = {
  "serene-v1": dynamic(() =>
    import("./serene/client").then((m) => m.SereneClient),
  ),
  "greysteed-v1": dynamic(() =>
    import("./greysteed/client").then((m) => m.GreysteedClient),
  ),
  adire: dynamic(() => import("./adire/client").then((m) => m.AdireClient)),
  balogun: dynamic(() =>
    import("./balogun/client").then((m) => m.BalogunClient),
  ),
};

export function ThemeClient({
  themeKey,
  children,
}: {
  themeKey: string;
  children: React.ReactNode;
}) {
  const Theme = ON_DEMAND[themeKey];
  return Theme ? <Theme>{children}</Theme> : <>{children}</>;
}
