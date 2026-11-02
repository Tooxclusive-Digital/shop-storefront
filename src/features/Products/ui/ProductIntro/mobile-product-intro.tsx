"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { RichText } from "@/shared/ui/rich-text";

type MobileProductIntroProps = {
  /** The product's most specific category, when it has one. */
  category?: string | null;
  name: string;
  description?: string | null;
  className?: string;
  /** Each theme passes the type classes its details panel uses. */
  categoryClassName?: string;
  nameClassName?: string;
  descriptionClassName?: string;
};

/**
 * Category, name and description at the top of a product page on mobile,
 * above the photos, so what sits directly under the photos is the choice
 * of size, colour and other options. The details panel hides its own
 * copies on mobile when this is shown (its `mobileIntroAbove` prop).
 *
 * The description is clamped to three lines with "Read more": the full
 * copy here would push the photos off the first screen.
 */
export function MobileProductIntro({
  category,
  name,
  description,
  className,
  categoryClassName,
  nameClassName,
  descriptionClassName,
}: MobileProductIntroProps) {
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);

  // Whether the clamp is hiding anything, so "Read more" only appears
  // when there is more. Measured while closed (open has nothing to cut).
  // The observer reports once on observe(), then on every resize.
  useLayoutEffect(() => {
    if (open) return;
    const el = textRef.current?.firstElementChild as HTMLElement | null;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      setOverflows(el.scrollHeight > el.clientHeight + 1),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [open, description]);

  return (
    <div className={className}>
      {category ? (
        <span className={cn("block", categoryClassName)}>{category}</span>
      ) : null}
      <h1 className={nameClassName}>{name}</h1>
      {description ? (
        <div className="mt-3">
          <div ref={textRef}>
            <RichText
              html={description}
              size="sm"
              className={cn(!open && "line-clamp-3", descriptionClassName)}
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
      ) : null}
    </div>
  );
}
