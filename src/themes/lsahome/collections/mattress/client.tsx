"use client";

import dynamic from "next/dynamic";

/** Fetched only where the page is shown, as home/bed/client.tsx does. It
 *  is still rendered on the server. */
export const MattressHubPage = dynamic(() =>
  import("./hub-page").then((m) => m.MattressHubPage),
);
