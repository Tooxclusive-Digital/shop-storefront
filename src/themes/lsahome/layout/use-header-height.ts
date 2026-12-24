"use client";

import { useEffect, useState } from "react";

/** How far down the screen the shop's own header reaches as it follows. */
export function useHeaderHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const watch = new ResizeObserver(() => setHeight(header.offsetHeight));
    watch.observe(header);
    return () => watch.disconnect();
  }, []);
  return height;
}
