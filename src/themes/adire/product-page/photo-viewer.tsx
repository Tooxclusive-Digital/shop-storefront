"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { SharpeningPhoto } from "@/features/Products/ui/ProductGallery/sharpening-photo";
import type { ProductPhoto } from "../lib/product-photos";
import { iconButton } from "../lib/styles";
import { useReturnFocus } from "../lib/use-return-focus";

/**
 * The photos whole and as large as the screen, one at a time. Each shows
 * the copy the page already has until its large one is in, and the ones
 * either side load ahead.
 */
export function PhotoViewer({
  photos,
  start,
  name,
  sizes,
  onPage,
  onClose,
}: {
  photos: ProductPhoto[];
  start: number;
  name: string;
  /**
   * The `sizes` of the large copy. A photo is shown whole, so on a wide
   * screen it is the height that limits it: asking for the full width
   * fetched one several times larger than it was shown.
   */
  sizes: string;
  /** The `sizes` a photo has on the page itself. */
  onPage: (i: number) => string;
  onClose: () => void;
}) {
  const focus = useReturnFocus();
  const [track, setTrack] = useState<HTMLDivElement | null>(null);
  const [at, setAt] = useState(Math.min(start, photos.length - 1));

  // Opens on the photo that was pressed.
  useEffect(() => {
    track?.scrollTo({ left: start * track.clientWidth, behavior: "instant" });
  }, [track, start]);

  const go = (to: number) =>
    track?.scrollTo({ left: to * track.clientWidth, behavior: "smooth" });

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          {...focus}
          aria-describedby={undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(at + 1);
            if (e.key === "ArrowLeft") go(at - 1);
          }}
          className="fixed inset-0 z-[70] flex flex-col bg-background text-foreground outline-none"
        >
          <div className="flex items-center justify-between py-2 pr-2 pl-4 text-[16px] lg:pr-6 lg:pl-12">
            <Dialog.Title className="truncate font-normal">
              {name}
              {photos.length > 1 ? (
                <span className="ml-3 text-muted-foreground tabular-nums">
                  {at + 1} of {photos.length}
                </span>
              ) : null}
            </Dialog.Title>
            <Dialog.Close className={iconButton} aria-label="Close">
              <X className="size-6" strokeWidth={1.5} />
            </Dialog.Close>
          </div>
          <div
            ref={setTrack}
            onScroll={(e) => {
              const el = e.currentTarget;
              setAt(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
            }}
            className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {photos.map((photo, i) => (
              <div
                key={photo.src}
                className="relative w-full shrink-0 snap-center"
              >
                <SharpeningPhoto
                  src={photo.src}
                  alt={`${name}, photo ${i + 1}`}
                  sizes={sizes}
                  previewSizes={onPage(i)}
                  loading={Math.abs(i - at) <= 1 ? "eager" : "lazy"}
                  className="object-contain"
                />
              </div>
            ))}
          </div>
          {photos.length > 1 ? (
            <div className="flex justify-center gap-2 py-2">
              <button
                type="button"
                className={iconButton}
                aria-label="Previous photo"
                disabled={at === 0}
                onClick={() => go(at - 1)}
              >
                <ChevronLeft className="size-6" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                className={iconButton}
                aria-label="Next photo"
                disabled={at === photos.length - 1}
                onClick={() => go(at + 1)}
              >
                <ChevronRight className="size-6" strokeWidth={1.5} />
              </button>
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
