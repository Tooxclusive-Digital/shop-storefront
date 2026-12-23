"use client";

import { useEffect, useState } from "react";
import type { HeaderConfigV1 } from "@/config/types/header-types";
import { container } from "../../lib/styles";

type Slide = NonNullable<HeaderConfigV1["topBar"]>["slides"][number];

function Message({
  slide,
  className = "",
}: {
  slide: Slide;
  className?: string;
}) {
  return (
    <p className={className}>
      {slide.text}
      {slide.link ? (
        <>
          {" "}
          <a
            href={slide.link.href}
            data-announcement-id={slide.announcementId}
            className="underline underline-offset-[3px]"
          >
            {slide.link.label}
          </a>
        </>
      ) : null}
    </p>
  );
}

/**
 * The strip above the header. A laptop has room for two messages, one at
 * each end. More than that, or two on a phone, take turns.
 */
export function TopBar({
  topBar,
  className = "bg-primary text-primary-foreground",
  within = container,
}: {
  topBar: HeaderConfigV1["topBar"];
  /** Its colours. */
  className?: string;
  /** Its side margins. */
  within?: string;
}) {
  const slides = (topBar?.slides ?? []).filter((s) => s.text?.trim());
  const [shown, setShown] = useState(0);
  const [held, setHeld] = useState(false);
  const turns = topBar?.autoplay?.enabled !== false && slides.length > 1;
  const every = Math.max(3000, topBar?.autoplay?.intervalMs ?? 6000);

  useEffect(() => {
    if (!turns || held) return;
    const id = window.setInterval(() => setShown((n) => n + 1), every);
    return () => window.clearInterval(id);
  }, [turns, held, every]);

  if (!topBar?.enabled || !slides.length) return null;
  const current = slides[shown % slides.length];
  const pair = slides.length === 2;

  return (
    <div
      className={className}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className={within}>
        <Message
          slide={current}
          className={`py-[7px] text-center text-[14px] leading-[1.5] lg:py-2 lg:text-[15px] ${pair ? "lg:hidden" : ""}`}
        />
        {pair ? (
          <div className="hidden justify-between gap-6 py-2 text-[15px] lg:flex">
            <Message slide={slides[0]} />
            <Message slide={slides[1]} className="text-right" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
