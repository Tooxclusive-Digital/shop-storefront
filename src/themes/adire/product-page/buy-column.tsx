"use client";

import { useEffect, useRef } from "react";

/** Below the header, on a laptop. */
const UNDER_HEADER = 96;

/**
 * The half with everything needed to buy. It stays in view while longer
 * photos scroll past; when it is taller than the screen, it stops at its
 * own end rather than its start, so the button is never out of reach.
 */
export function BuyColumn({ children }: { children: React.ReactNode }) {
  const column = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = column.current;
    if (!el) return;
    const place = () => {
      const room = window.innerHeight - el.offsetHeight - 24;
      el.style.top = `${Math.min(UNDER_HEADER, room)}px`;
    };
    place();
    const size = new ResizeObserver(place);
    size.observe(el);
    window.addEventListener("resize", place);
    return () => {
      size.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  return (
    <div
      ref={column}
      className="px-4 pt-4 text-[16px] md:px-8 lg:sticky lg:px-0 lg:pt-8 lg:text-[17px]"
    >
      {children}
    </div>
  );
}
