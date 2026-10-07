"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A carousel's controls along its bottom edge, as JD Sports lays them
 * out: previous in the bottom-left corner, next in the bottom-right, and
 * a dot per slide between them with the current one stretched into a
 * bar. Nothing sits over the middle of the picture.
 *
 * The arrows are a translucent grey disc with a white chevron, which
 * reads on a light product photo and a dark banner alike. `tone` sets
 * the dots: light (white) for a hero, whose photo sits under a dark
 * overlay; dark for a product photo, on a small frosted backing, since
 * a product can be any colour and dark dots vanish on a black jacket.
 */
export function CarouselControls({
  count,
  active,
  onPrev,
  onNext,
  onSelect,
  tone = "light",
  showArrows = true,
  showDots = true,
  className,
}: {
  count: number;
  active: number;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
  tone?: "light" | "dark";
  showArrows?: boolean;
  showDots?: boolean;
  className?: string;
}) {
  if (count < 2 || (!showArrows && !showDots)) return null;

  const arrow =
    "pointer-events-auto flex size-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/55 md:size-10";

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 z-20 grid grid-cols-[1fr_auto_1fr] items-center",
        className,
      )}
    >
      <div>
        {showArrows ? (
          <button
            type="button"
            aria-label="Previous slide"
            className={arrow}
            onClick={onPrev}
          >
            <ChevronLeft className="size-5" />
          </button>
        ) : null}
      </div>

      {showDots ? (
        <div
          className={cn(
            "pointer-events-auto flex items-center gap-1.5",
            tone === "dark" &&
              "rounded-full bg-white/75 px-2 py-1.5 backdrop-blur-sm",
          )}
        >
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === active}
              onClick={() => onSelect(i)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === active ? "w-5" : "w-1.5",
                tone === "light"
                  ? i === active
                    ? "bg-white"
                    : "bg-white/55 hover:bg-white/80"
                  : i === active
                    ? "bg-black/80"
                    : "bg-black/25 hover:bg-black/45",
              )}
            />
          ))}
        </div>
      ) : (
        <div />
      )}

      <div className="flex justify-end">
        {showArrows ? (
          <button
            type="button"
            aria-label="Next slide"
            className={arrow}
            onClick={onNext}
          >
            <ChevronRight className="size-5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
