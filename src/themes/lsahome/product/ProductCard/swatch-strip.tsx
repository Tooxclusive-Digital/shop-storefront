"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * A product card's colour swatches on one line.
 *
 * However many colours a product has, the row stays one swatch high:
 * what doesn't fit scrolls sideways, and chevrons appear at either end
 * only when it overflows, dimmed at the end it can't go past. A row
 * that fits shows no chevrons at all. On touch screens the row also
 * scrolls with a swipe.
 */
export function SwatchStrip({
  label,
  children,
}: {
  /** Names the row for screen readers, e.g. "Colours". */
  label: string;
  children: ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  // Assumes it fits until measured, so the server and first paint show
  // no chevrons; a row that overflows gains them once measured.
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdges({ atStart: el.scrollLeft <= 1, atEnd: el.scrollLeft >= max - 1 });
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    // ResizeObserver reports once as soon as it starts observing, which
    // takes the first measurement, and again whenever the card resizes.
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [measure]);

  const overflows = !(edges.atStart && edges.atEnd);

  const page = (direction: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({
      left: direction * el.clientWidth * 0.75,
      behavior: "smooth",
    });
  };

  const chevron =
    "flex h-8 w-5 shrink-0 cursor-pointer items-center justify-center text-foreground transition-opacity disabled:cursor-default disabled:opacity-25";

  return (
    <div className="-mx-1 mt-1 flex items-center">
      {overflows ? (
        <button
          type="button"
          onClick={() => page(-1)}
          disabled={edges.atStart}
          aria-label="Previous colours"
          className={chevron}
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
        </button>
      ) : null}

      {/* Padded so a selected swatch's ring isn't cut off at the edges;
          the row's negative margin keeps the swatches lined up with the
          name and price above. */}
      <div
        ref={scroller}
        role="group"
        aria-label={label}
        className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      {overflows ? (
        <button
          type="button"
          onClick={() => page(1)}
          disabled={edges.atEnd}
          aria-label="More colours"
          className={chevron}
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
        </button>
      ) : null}
    </div>
  );
}
