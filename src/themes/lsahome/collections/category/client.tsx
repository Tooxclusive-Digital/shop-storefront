"use client";

import dynamic from "next/dynamic";

/** Fetched only where the page is shown, as home/bed/client.tsx does. It
 *  is still rendered on the server. */
export const CategoryPage = dynamic(() =>
  import("./category-page").then((m) => m.CategoryPage),
);
