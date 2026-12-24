/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { Maximize2, ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductGalleryProps } from "@/features/Products/types/products";
import { motion } from "framer-motion";
import { EASE } from "@/shared/animations/motion-tokens";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { ImageLightbox } from "./image-lightbox";
import { PHOTO_SIZES, THUMB_SIZES } from "./photo-sizes";
import { SharpeningPhoto } from "@/features/Products/ui/ProductGallery/sharpening-photo";
import {
  isColourOption,
  normOption,
  optionOf,
} from "@/features/Products/lib/variant-options";
import {
  GalleryVideo,
  VideoThumb,
  buildSlides,
} from "@/features/Products/ui/ProductGallery/gallery-media";
import { useAppSelector } from "@/store/hooks";

/** How many of the first photos load in the background, one at a time,
 * once the page's own images are in. Enough for most products; one with
 * 40 photos doesn't fetch them all for a shopper who looks at two. */
const WARM_AHEAD = 8;

interface LsaHomeGalleryProps extends ProductGalleryProps {
  /** The currently-selected variant's own image, from any attribute
   * (color, size, etc) — swaps the active gallery image whenever the
   * matched variant has its own distinct photo. */
  activeVariantImage?: string | null;
  /** The colour the shopper picked ("Navy"), or null until they pick one.
   * Its photos lead the gallery and other colours' photos are hidden. */
  activeColour?: string | null;
}

/** lsahome's own product gallery — thumbnail strip beside a click-to-zoom
 * main image, no visual inheritance from modave's ProductGallery. The
 * "collect every image (product + per-variant)" logic below mirrors
 * modave's since it's genuinely reusable data-shaping, but is
 * reimplemented here rather than imported (that file also carries
 * modave's own layout-variant switch, which lsahome doesn't need). */
export function ProductGallery({
  product,
  activeVariantImage,
  activeColour,
}: LsaHomeGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  // From the runtime store rather than a config prop — the customiser
  // writes there, and reading the static config would mean the toggle
  // only worked for a local JSON preset, not a database-backed store.
  // Same reasoning as showInfoSections on the product page.
  const galleryVariant = useAppSelector(
    (s) => s.runtimeConfig.ui.product.galleryVariant ?? "V1",
  );

  // Click-to-zoom on the main image. Only the enlarge button opens the
  // lightbox now — the photo itself magnifies in place, which is what a
  // shopper reaches for when checking a weave or a stitch.
  //
  // Click rather than hover: hover does not exist on touch, and this is
  // a mobile-first storefront. origin tracks the pointer so the zoom
  // pans to wherever you move while held open.
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const [lightboxOpen, setLightboxOpen] = useState(false);
  // The lightbox browses independently of the strip behind it. Sharing
  // one index meant every chevron click in the lightbox also scrolled
  // the gallery underneath the overlay, which reads as the page moving
  // on its own.
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const lastVariantImageRef = useRef<string | null>(null);

  // Every photo: the product's own, then any variant photo not among them.
  const allImages = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    const push = (src?: string | null) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      out.push(src);
    };
    for (const img of product?.images ?? []) push(img?.src);
    for (const v of (product?.variations ?? []) as any[]) push(v?.image?.src);
    return out;
  }, [product]);

  /**
   * Each colour's own photos: the ones the merchant tagged to it in the
   * colour gallery, or, for a colour with none tagged, the photos of its
   * variants. Keyed by the normalised value, which is all the storefront
   * sees of an option (`options` is a plain string[] for Woo
   * compatibility, and optionImages rides alongside it keyed the same way).
   */
  const photosByColour = useMemo(() => {
    const byColour = new Map<string, string[]>();
    const colourAttr = ((product?.attributes ?? []) as any[]).find((a) =>
      isColourOption(a?.name ?? ""),
    );
    if (!colourAttr) return byColour;
    const add = (value: string, src?: string | null) => {
      if (!value || !src) return;
      const list = byColour.get(value) ?? [];
      if (!list.includes(src)) list.push(src);
      byColour.set(value, list);
    };

    for (const entry of colourAttr.optionImages ?? []) {
      for (const img of entry?.images ?? [])
        add(normOption(entry.value), img?.src);
    }
    const tagged = new Set(byColour.keys());
    for (const v of (product?.variations ?? []) as any[]) {
      const value = optionOf(v, colourAttr.name);
      if (!tagged.has(value)) add(value, v?.image?.src);
    }
    return byColour;
  }, [product]);

  /**
   * Until the shopper picks a colour, every photo. Once they do, that
   * colour's photos first, then the shared ones (lifestyle and detail
   * shots that belong to no colour); other colours' photos are hidden. A
   * colour with no photos of its own keeps the full gallery.
   */
  const galleryImages = useMemo(() => {
    const own = activeColour
      ? photosByColour.get(normOption(activeColour))
      : undefined;
    if (!own?.length) return allImages;
    const anyColour = new Set([...photosByColour.values()].flat());
    return [...own, ...allImages.filter((src) => !anyColour.has(src))];
  }, [allImages, photosByColour, activeColour]);

  // The photos, then the video as the last slide (after a colour's own
  // photos too). The lightbox is for photos only.
  const video = product?.video;
  const slides = useMemo(
    () => buildSlides(galleryImages, video),
    [galleryImages, video],
  );
  const lightboxImages = galleryImages.length
    ? galleryImages
    : [PRODUCT_IMAGE_PLACEHOLDER];

  useEffect(() => {
    setActiveIndex((i) => Math.max(0, Math.min(i, slides.length - 1)));
  }, [slides.length]);

  useLayoutEffect(() => {
    if (!activeVariantImage) return;
    if (lastVariantImageRef.current === activeVariantImage) return;
    lastVariantImageRef.current = activeVariantImage;

    const idx = galleryImages.indexOf(activeVariantImage);
    if (idx !== -1) setActiveIndex(idx);
  }, [activeVariantImage, galleryImages]);

  const safeIndex = Math.min(activeIndex, slides.length - 1);
  const current = slides[safeIndex];

  // Full-size photos the gallery has asked for, by src. Only one shows;
  // the rest sit underneath at opacity 0, so a click finds its photo
  // already downloaded. The strip's thumbnails are 64px copies, and each
  // full-size copy is a separate request to the image resizer that takes
  // most of a second the first time, so fetching it on click left the
  // box empty after the crossfade had already run. Starts with the first
  // photo so it still renders on the server, with priority.
  const [warm, setWarm] = useState<Set<string>>(() =>
    slides[0] && !slides[0].video ? new Set([slides[0].src]) : new Set(),
  );
  const [loaded, setLoaded] = useState<Set<string>>(() => new Set());
  // Photos with something to show: the full-size one, or the thumbnail's
  // copy of it, which is usually in the browser already.
  const [ready, setReady] = useState<Set<string>>(() => new Set());
  // What the box shows: the selected photo as soon as there is a copy of
  // it, small or large, until then the one before it, so a switch never
  // fades into the empty box.
  const [shownSrc, setShownSrc] = useState<string | null>(null);

  const warmUp = useCallback((srcs: (string | null | undefined)[]) => {
    setWarm((prev) => {
      const add = srcs.filter((src): src is string => !!src && !prev.has(src));
      return add.length ? new Set([...prev, ...add]) : prev;
    });
  }, []);

  const markReady = (src: string) =>
    setReady((prev) => (prev.has(src) ? prev : new Set(prev).add(src)));
  const markLoaded = (src: string) => {
    markReady(src);
    setLoaded((prev) => (prev.has(src) ? prev : new Set(prev).add(src)));
  };

  // The selected photo and the ones either side, for the arrows.
  useEffect(() => {
    const photoAt = (i: number) => {
      const slide = slides[(i + slides.length) % slides.length];
      return slide && !slide.video ? slide.src : null;
    };
    warmUp([
      photoAt(safeIndex),
      photoAt(safeIndex + 1),
      photoAt(safeIndex - 1),
    ]);
  }, [safeIndex, slides, warmUp]);

  // Then the first few, one at a time while nothing else is loading. A
  // phone has no hover to start a thumbnail early, so this is what makes
  // a tap there feel instant.
  useEffect(() => {
    for (const src of warm) if (!loaded.has(src)) return;
    const next = slides
      .slice(0, WARM_AHEAD)
      .find((slide) => !slide.video && !warm.has(slide.src));
    if (next) warmUp([next.src]);
  }, [warm, loaded, slides, warmUp]);

  const currentPhoto = current.video ? null : current.src;
  useEffect(() => {
    if (currentPhoto && ready.has(currentPhoto)) setShownSrc(currentPhoto);
  }, [currentPhoto, ready]);

  // Until something has loaded (first paint), or when a colour change
  // took the shown photo out of the gallery, the selected photo shows as
  // it arrives.
  const shownInGallery =
    !!shownSrc && slides.some((slide) => slide.src === shownSrc);
  const displaySrc =
    currentPhoto && (ready.has(currentPhoto) || !shownInGallery)
      ? currentPhoto
      : shownSrc;

  // Hovering, focusing or pressing a thumbnail starts its photo before the
  // click lands.
  const warmSlide = (slide: (typeof slides)[number]) => {
    if (!slide.video) warmUp([slide.src]);
  };

  const goPrev = () => {
    setZoomed(false);
    setActiveIndex((i) => (i === 0 ? slides.length - 1 : i - 1));
  };
  const goNext = () => {
    setZoomed(false);
    setActiveIndex((i) => (i === slides.length - 1 ? 0 : i + 1));
  };

  // Opens on whatever the gallery is showing; from there the two are
  // independent, and closing leaves the gallery where it was.
  // Switching thumbnail or colour while zoomed would leave the new photo
  // magnified at the previous pointer position. Reset with the image.
  const showImage = (idx: number) => {
    setZoomed(false);
    setActiveIndex(idx);
  };

  const trackOrigin = (e: React.MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setOrigin({
      x: ((e.clientX - box.left) / box.width) * 100,
      y: ((e.clientY - box.top) / box.height) * 100,
    });
  };

  const openLightbox = (at?: number) => {
    setLightboxIndex(at ?? safeIndex);
    setLightboxOpen(true);
  };

  const lightboxPrev = () =>
    setLightboxIndex((i) => (i === 0 ? lightboxImages.length - 1 : i - 1));
  const lightboxNext = () =>
    setLightboxIndex((i) => (i === lightboxImages.length - 1 ? 0 : i + 1));

  return (
    <>
      {/* items-stretch (the default) from lg, deliberately: the image
          is the only child with an intrinsic height — aspect-6/7 off its
          own width — so it defines the row, and the strip's wrapper
          stretches to match. */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
        {/* V3 is "Single image" — no strip at all. V1/V2 differ only in
            which side it sits on, which the existing order- classes
            already express. */}
        {slides.length > 1 && galleryVariant !== "V3" ? (
          // From lg the strip is absolutely placed inside this wrapper,
          // so the thumbnails add no height to the row: the wrapper is
          // stretched to the image's height and the strip scrolls within
          // it. In flow (min-h-0 alone), the row still grew to the
          // strip's full height — 23 photos made it 1,650px and dragged
          // the image box with it, far past its ratio.
          <div
            className={`order-2 lg:relative lg:w-16 ${
              galleryVariant === "V2" ? "lg:order-2" : "lg:order-1"
            }`}
          >
            <div
              style={{ scrollbarWidth: "none" }}
              className="flex gap-2 overflow-x-auto lg:absolute lg:inset-0 lg:flex-col lg:overflow-y-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {slides.map((slide, idx) => (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => showImage(idx)}
                  onPointerEnter={() => warmSlide(slide)}
                  onPointerDown={() => warmSlide(slide)}
                  onFocus={() => warmSlide(slide)}
                  aria-label={slide.video ? "Play video" : undefined}
                  className={`relative h-16 w-14 shrink-0 overflow-hidden border-2 bg-(--sand,transparent) transition-all lg:h-16 lg:w-16 ${
                    safeIndex === idx
                      ? "border-foreground opacity-100"
                      : "border-transparent opacity-60 hover:opacity-90"
                  }`}
                >
                  {slide.video ? (
                    <VideoThumb src={slide.src} />
                  ) : (
                    <Image
                      src={slide.src}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      className="object-cover mix-blend-multiply"
                      sizes={THUMB_SIZES}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div
          // Height is a consequence of the ratio, not a setting: with a
          // fixed aspect the column width sets it. Changing this to get
          // a shorter gallery was tried and does not work — cropping to
          // square loses a fifth of a 4:5 frame, and object-contain
          // letterboxes a grey-backed photo against the near-white
          // bg-muted. If the gallery must be wide AND short it needs
          // square exports for the gallery while the card keeps 4:5.
          //
          // No max-height: a cap fights an aspect ratio, since past a
          // certain width the clamp wins and the box stops holding the
          // ratio at all. The ratio is the constraint; the column width
          // decides the size.
          className={`group relative order-1 aspect-6/7 flex-1 overflow-hidden bg-(--sand,var(--color-muted)) ${
            current.video ? "" : zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
          } ${galleryVariant === "V2" ? "lg:order-1" : "lg:order-2"}`}
          onClick={(e) => {
            // The video plays as it is; zoom is for photos.
            if (current.video) return;
            if (!zoomed) trackOrigin(e);
            setZoomed((z) => !z);
          }}
          onMouseMove={(e) => {
            if (zoomed) trackOrigin(e);
          }}
          onMouseLeave={() => setZoomed(false)}
        >
          {current.video ? (
            <motion.div
              key={current.src}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: EASE.out }}
            >
              <GalleryVideo src={current.src} label={`${product.name} video`} />
            </motion.div>
          ) : null}

          {/* Every photo asked for so far, stacked; switching crossfades
              to the selected one, its thumbnail's copy first if the large
              one isn't in yet, with the same small scale settle as before. group-hover zoom signals the
              click-to-zoom affordance. */}
          {slides.map((slide, idx) => {
            if (slide.video || !warm.has(slide.src)) return null;
            const visible = !current.video && slide.src === displaySrc;
            return (
              <div
                key={slide.src}
                aria-hidden={!visible}
                // Multiplied, so the white a product was photographed on
                // takes the page's colour and only the product is left.
                className={`absolute inset-0 mix-blend-multiply transition-[opacity,scale] duration-550 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  visible
                    ? "scale-100 opacity-100"
                    : "pointer-events-none scale-104 opacity-0"
                }`}
              >
                <SharpeningPhoto
                  src={slide.src}
                  alt={visible ? product.name : ""}
                  previewSizes={THUMB_SIZES}
                  blurred
                  onPreview={() => markReady(slide.src)}
                  onSharp={() => markLoaded(slide.src)}
                  // transform-origin follows the pointer, so zooming in on
                  // a corner shows that corner rather than the middle.
                  style={
                    visible
                      ? { transformOrigin: `${origin.x}% ${origin.y}%` }
                      : undefined
                  }
                  className={`object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    visible && zoomed ? "scale-200" : "scale-100"
                  }`}
                  sizes={PHOTO_SIZES}
                  priority={idx === 0}
                />
              </div>
            );
          })}

          {/* Top-right expand affordance with a tooltip on hover. The
              previous always-on "Click to zoom" pill sat over the image
              permanently; an icon that explains itself only when hovered
              keeps the photograph unobstructed.

              Shown for any image, not just galleries with more than one —
              a single image is just as zoomable, and hiding the cue there
              made the behaviour look inconsistent. */}
          {/* Uses the shared shadcn Tooltip, same as the product card's
              compare and quick-view controls — one tooltip behaviour
              across the theme rather than a hand-rolled variant here. */}
          <div
            className={`absolute right-4 top-4 z-10 ${current.video ? "hidden" : ""}`}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={(e) => {
                    // The tile itself opens the lightbox too, so without
                    // this the click fires both handlers.
                    e.stopPropagation();
                    openLightbox();
                  }}
                  aria-label="Enlarge image"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-xs bg-foreground/85 text-background backdrop-blur-sm transition-colors duration-300 hover:bg-foreground"
                >
                  <Maximize2 className="size-4" aria-hidden />
                </button>
              </TooltipTrigger>
              <TooltipContent side="left">Click to enlarge</TooltipContent>
            </Tooltip>
          </div>

          {slides.length > 1 ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-foreground backdrop-blur-sm transition-opacity lg:opacity-0 lg:group-hover:opacity-100 touch:opacity-100"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-foreground backdrop-blur-sm transition-opacity lg:opacity-0 lg:group-hover:opacity-100 touch:opacity-100"
                aria-label="Next image"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          ) : null}
        </div>
      </div>

      <ImageLightbox
        images={lightboxImages}
        currentIndex={Math.min(lightboxIndex, lightboxImages.length - 1)}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onPrev={lightboxPrev}
        onNext={lightboxNext}
        onSelect={setLightboxIndex}
        productName={product.name}
      />
    </>
  );
}
