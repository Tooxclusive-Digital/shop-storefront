"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { RichText } from "@/shared/ui/rich-text";

type ClampedDescriptionProps = {
  html: string;
  /** Type classes for the text; the clamp is added on top. */
  className?: string;
};

/**
 * A product description clamped to three lines, with "Read more" to open
 * it in place and "Show less" to close it again. The button only appears
 * when the clamp is actually hiding something.
 */
export function ClampedDescription({ html, className }: ClampedDescriptionProps) {
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);

  // Whether the clamp is hiding anything. Measured while closed (open has
  // nothing to cut). The observer reports once on observe(), then on every
  // resize, which also covers a parent that starts out display:none.
  useLayoutEffect(() => {
    if (open) return;
    const el = textRef.current?.firstElementChild as HTMLElement | null;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      setOverflows(el.scrollHeight > el.clientHeight + 1),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [open, html]);

  return (
    <div>
      <div ref={textRef}>
        <RichText
          html={html}
          size="sm"
          className={cn(!open && "line-clamp-3", className)}
        />
      </div>
      {overflows || open ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="mt-1 cursor-pointer text-sm font-medium text-foreground underline underline-offset-4"
          aria-expanded={open}
        >
          {open ? "Show less" : "Read more"}
        </button>
      ) : null}
    </div>
  );
}
