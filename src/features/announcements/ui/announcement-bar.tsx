"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { HeaderConfigV1 } from "@/config/types/header-types";

type Slides = NonNullable<HeaderConfigV1["topBar"]>["slides"];

/** How long each message shows when several run at once. */
const TURN_MS = 5_000;

/**
 * Top bar messages from Announcements, for the themes that have no bar of
 * their own (Andrea, Calla, Clair; THEMES_WITH_TOP_BAR has the rest). One
 * line in the store's colours, above the header; several take turns. Not on
 * checkout or payment pages, where every theme shows a plain header.
 */
export function AnnouncementBar({ slides }: { slides: Slides }) {
  const pathname = usePathname();
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(
      () => setTurn((n) => (n + 1) % slides.length),
      TURN_MS,
    );
    return () => window.clearInterval(t);
  }, [slides.length]);

  if (
    !slides.length ||
    pathname?.startsWith("/checkout") ||
    pathname?.startsWith("/pay")
  ) {
    return null;
  }

  const slide = slides[turn % slides.length];

  return (
    <div className="w-full bg-primary text-primary-foreground">
      <p
        key={turn}
        aria-live="polite"
        className="mx-auto max-w-screen-xl px-4 py-2.5 text-center text-xs font-semibold tracking-wide animate-in fade-in-0 duration-500 md:text-[13px]"
      >
        {slide.text}
        {slide.link ? (
          <a
            href={slide.link.href}
            data-announcement-id={slide.announcementId}
            className="ml-2 underline underline-offset-2 hover:opacity-80"
          >
            {slide.link.label}
          </a>
        ) : null}
      </p>
    </div>
  );
}
