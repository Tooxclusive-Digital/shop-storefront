"use client";

import dynamic from "next/dynamic";

/**
 * This theme's code reaches every shop's JavaScript (see
 * themes/theme-client.tsx), so the interactive sections are fetched only
 * where a homepage has them. They are still rendered on the server.
 */
export const BedSizeSection = dynamic(() =>
  import("./sections").then((m) => m.BedSizeSection),
);
export const BedLayersSection = dynamic(() =>
  import("./sections").then((m) => m.BedLayersSection),
);
export const BeddingSetsSection = dynamic(() =>
  import("./sections").then((m) => m.BeddingSetsSection),
);
export const MattressPairSection = dynamic(() =>
  import("./sections").then((m) => m.MattressPairSection),
);
export const TowelWallSection = dynamic(() =>
  import("./sections").then((m) => m.TowelWallSection),
);
