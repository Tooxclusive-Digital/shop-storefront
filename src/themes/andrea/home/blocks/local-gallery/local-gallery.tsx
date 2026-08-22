// local-gallery.tsx
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import type {
  LocalGallerySectionV1,
  LocalGalleryItemV1,
} from "@/config/types/pages/Home/home-sections.types";
import { Play, ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { FaInstagram } from "react-icons/fa6";
import { Button } from "@/shared/ui/button";
import {
  ScrollReveal,
  RevealGroup,
  RevealItem,
} from "@/shared/animations/scroll-reveal";
import { TextReveal } from "@/shared/animations/text-reveal";
// ─── Types ────────────────────────────────────────────────────────────────────

interface GalleryApiItem {
  id: string;
  filename: string;
  url: string;
  type: "image" | "video";
  caption?: string;
  instagramUrl?: string;
  poster?: string;
  uploadedAt: string;
}

type GalleryItem = LocalGalleryItemV1 | GalleryApiItem;
type Status = "loading" | "live" | "seed";

// ─── Utils ────────────────────────────────────────────────────────────────────

function isVideo(item: GalleryItem) {
  return item.type === "video";
}

function getPoster(item: GalleryItem): string | undefined {
  return "poster" in item ? item.poster : undefined;
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonGrid({ count, gap }: { count: number; gap: string }) {
  return (
    <div className="grid w-full grid-cols-2 md:grid-cols-3" style={{ gap }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="aspect-square animate-pulse bg-linear-to-r from-neutral-100 via-neutral-200 to-neutral-100"
        />
      ))}
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────

function GalleryModal({
  items,
  activeIndex,
  onClose,
  onPrev,
  onNext,
}: {
  items: GalleryItem[];
  activeIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const item = items[activeIndex];
  const videoRef = useRef<HTMLVideoElement>(null);
  const poster = getPoster(item);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
  }, [activeIndex]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      {/* Close */}
      <button
        onClick={onClose}
        className="absolute cursor-pointer top-4 right-4 z-20 text-white/70 hover:text-white transition-colors p-2"
        aria-label="Close"
      >
        <X size={40} />
      </button>

      {/* Prev */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        className="absolute cursor-pointer left-2 md:left-6 z-20 grid place-items-center size-10 md:size-auto rounded-full bg-black/30 md:bg-transparent text-white/80 hover:text-white transition-colors md:p-2 disabled:opacity-20"
        disabled={activeIndex === 0}
        aria-label="Previous"
      >
        <ChevronLeft className="size-6 md:size-[60px]" />
      </button>

      {/* Next */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        className="absolute cursor-pointer right-2 md:right-6 z-20 grid place-items-center size-10 md:size-auto rounded-full bg-black/30 md:bg-transparent text-white/80 hover:text-white transition-colors md:p-2 disabled:opacity-20"
        disabled={activeIndex === items.length - 1}
        aria-label="Next"
      >
        <ChevronRight className="size-6 md:size-[60px]" />
      </button>

      {/* Card */}
      <div
        className="relative z-10 flex max-h-[90svh] w-full max-w-5xl items-center justify-center overflow-hidden px-14 md:px-24 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Media */}
        <div className="relative flex w-full items-center justify-center">
          {isVideo(item) ? (
            <video
              ref={videoRef}
              src={item.url}
              poster={poster}
              loop
              playsInline
              className="max-h-[85svh] w-auto max-w-full object-contain"
            />
          ) : (
            <Image
              src={item.url}
              alt={item.caption ?? `Gallery image ${activeIndex + 1}`}
              width={1200}
              height={1600}
              className="h-auto max-h-[85svh] w-auto max-w-full object-contain"
              unoptimized={item.url.startsWith("http")}
            />
          )}
        </div>

        {/* Position in the set, which the info panel used to carry. */}
        <p className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 rounded-full bg-black/40 px-3 py-1 text-[0.7rem] tracking-widest text-white/80">
          {activeIndex + 1} / {items.length}
        </p>
      </div>
    </div>
  );
}

// ─── Tile ─────────────────────────────────────────────────────────────────────

function Tile({
  item,
  index,
  hovered,
  onEnter,
  onLeave,
  onClick,
}: {
  item: GalleryItem;
  index: number;
  hovered: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onClick: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const poster = getPoster(item);

  useEffect(() => {
    if (!videoRef.current) return;
    if (hovered) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [hovered]);

  return (
    <div
      className="relative aspect-square overflow-hidden cursor-pointer opacity-0 animate-fade-up"
      style={{ animationDelay: `${index * 50}ms` }}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onClick={onClick}
    >
      {/* Media */}
      {isVideo(item) ? (
        <video
          // Painted behind the element so the tile is black from first
          // render rather than transparent until the poster resolves.
          style={{ backgroundColor: "#000" }}
          ref={videoRef}
          src={item.url}
          poster={poster}
          muted
          loop
          playsInline
          // "none", not "metadata": the items have no poster, so
          // fetching a first frame gave an inconsistent still — whatever
          // the video happened to open on. A flat black tile with the
          // play badge reads as deliberate, and costs no bytes until
          // someone actually opens it.
          preload="none"
          className={`w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
            hovered ? "scale-[1.04]" : "scale-100"
          }`}
        />
      ) : (
        <Image
          src={item.url}
          alt={item.caption ?? `Gallery image ${index + 1}`}
          fill
          sizes="(max-width: 640px) 33vw, 25vw"
          className={`object-cover transition-transform duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
            hovered ? "scale-[1.06]" : "scale-100"
          }`}
          unoptimized={item.url.startsWith("http")}
        />
      )}

      {/* Video play badge. Stays on hover: with no frame loading behind
          it, hiding it would leave a plain black square. */}
      {isVideo(item) && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-12 h-12 rounded-full bg-black/30 border border-white/50 flex items-center justify-center text-white backdrop-blur-sm">
            <Play />
          </div>
        </div>
      )}

      {/* Hover overlay */}
      <div
        className={`absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2 p-4 transition-opacity duration-300 ${
          hovered ? "opacity-100" : "opacity-0"
        }`}
      >
        {item.caption && (
          <p className="text-white text-[0.78rem] text-center leading-relaxed line-clamp-3">
            {item.caption.length > 80
              ? item.caption.slice(0, 80) + "…"
              : item.caption}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface Props {
  config: LocalGallerySectionV1;
  // Page grid into maxItems-sized pages with Previous/Next controls,
  // instead of showing (and capping at) a single page. Used by the
  // standalone /gallery page; the homepage section leaves this off.
  paginated?: boolean;
}

export default function LocalGallery({ config, paginated = false }: Props) {
  const {
    title,
    subtitle,
    handle,
    ctaLabel = "View Full Gallery",
    ctaHref,
    maxItems = 9,
    layout,
    seed = [],
  } = config;

  const gap = layout?.gap ?? "4px";

  // Seed is the source of truth — no API call needed
  // Skeleton shows briefly on mount so images have time to load
  const [ready, setReady] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [modalIndex, setModalIndex] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  // Distinguishes a page change from the initial mount, so the gallery
  // does not yank the reader to the top on first render.
  const didPage = useRef(false);

  /**
   * Paging swaps the items in place rather than navigating, so the
   * browser keeps the scroll position and the reader lands mid-grid on
   * page two.
   *
   * The scroll runs in an effect rather than in the click handler: a
   * smooth scroll started before React commits the new page gets
   * cancelled by the re-render, which is why calling it inline appeared
   * to do nothing.
   */
  useEffect(() => {
    if (!paginated || !didPage.current) return;
    didPage.current = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page, paginated]);

  const goToPage = useCallback((next: number) => {
    didPage.current = true;
    setPage(next);
  }, []);

  const pageSize = maxItems;
  const pageCount = paginated
    ? Math.max(1, Math.ceil(seed.length / pageSize))
    : 1;
  const items = paginated
    ? seed.slice(page * pageSize, page * pageSize + pageSize)
    : seed.slice(0, maxItems);

  useEffect(() => {
    // Single rAF so the skeleton flashes just long enough
    // for the browser to start loading images, then reveals the grid
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const openModal = useCallback((index: number) => setModalIndex(index), []);
  const closeModal = useCallback(() => setModalIndex(null), []);
  const prevModal = useCallback(
    () => setModalIndex((i) => (i !== null && i > 0 ? i - 1 : i)),
    [],
  );
  const nextModal = useCallback(
    () =>
      setModalIndex((i) => (i !== null && i < items.length - 1 ? i + 1 : i)),
    [items.length],
  );

  if (config.enabled === false) return null;

  return (
    <>
      <section className="w-[95%] mx-auto py-16">
        {/* ── Header ──
            The tiles below are deliberately not animated: the grid
            already has a skeleton-to-ready transition, and paging swaps
            items in place, so a stagger would replay an entrance every
            time the reader turned a page. */}
        <RevealGroup className="text-center mb-10 px-6" stagger={0.07}>
          {handle && (
            <RevealItem>
              <div className="inline-flex items-center gap-1.5 text-[0.75rem] tracking-[0.14em] uppercase text-neutral-400 mb-3">
                <FaInstagram className="w-4 h-4" />@{handle}
              </div>
            </RevealItem>
          )}
          {title && (
            <TextReveal
              as="h2"
              stagger={0.05}
              className="text-[clamp(1.6rem,3vw,2.4rem)] font-normal tracking-tight text-foreground mb-2"
            >
              {title}
            </TextReveal>
          )}
          {subtitle && (
            <RevealItem>
              <p className="text-[1rem] text-neutral-500">{subtitle}</p>
            </RevealItem>
          )}
        </RevealGroup>

        {/* ── Grid ── */}
        {!ready ? (
          <SkeletonGrid count={maxItems} gap={gap} />
        ) : (
          <div
            className="grid w-full grid-cols-2 md:grid-cols-3"
            style={{ gap }}
          >
            {items.map((item, i) => (
              <Tile
                key={item.id}
                item={item}
                index={i}
                hovered={hoveredId === item.id}
                onEnter={() => setHoveredId(item.id)}
                onLeave={() => setHoveredId(null)}
                onClick={() => openModal(i)}
              />
            ))}
          </div>
        )}

        {/* ── Pagination ── */}
        {paginated && pageCount > 1 && (
          <div className="flex items-center justify-center gap-6 mt-10 px-6">
            <Button
              variant="pill"
              onClick={() => goToPage(Math.max(0, page - 1))}
              disabled={page === 0}
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>
            <span className="text-[0.75rem] tracking-widest text-neutral-400">
              {page + 1} / {pageCount}
            </span>
            <Button
              variant="pill"
              onClick={() => goToPage(Math.min(pageCount - 1, page + 1))}
              disabled={page === pageCount - 1}
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* ── Footer ── */}
        {ctaHref && (
          <ScrollReveal className="flex flex-col items-center gap-2 mt-8 px-6">
            <Link href={ctaHref}>
              <Button variant="pillClean" className="px-8">
                {ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </ScrollReveal>
        )}
      </section>

      {/* ── Modal ── */}
      {modalIndex !== null && (
        <GalleryModal
          items={items}
          activeIndex={modalIndex}
          onClose={closeModal}
          onPrev={prevModal}
          onNext={nextModal}
        />
      )}
    </>
  );
}
