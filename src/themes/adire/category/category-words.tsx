"use client";

import { useEffect, useRef, useState } from "react";
import type { CollectionsPageConfigV1 } from "@/config/types/pages/Collections/collections-page.types";
import { textLink } from "../lib/styles";

/** The merchant's own words under the products, folded when they run long. */
export function CategoryWords({
  html,
  ui,
}: {
  html?: string | null;
  ui?: CollectionsPageConfigV1["ui"];
}) {
  const words = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const height = ui?.afterContentCollapsedHeightPx ?? 300;
  const folds = ui?.afterContentExpandable !== false;

  useEffect(() => {
    const el = words.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setLong(el.scrollHeight > height));
    watch.observe(el);
    return () => watch.disconnect();
  }, [height, html]);

  if (!html?.replace(/<[^>]*>|&nbsp;/g, "").trim()) return null;
  const folded = folds && !open;

  return (
    <section className="mt-12 border-t border-foreground pt-5 lg:mt-18 lg:pt-6">
      <div
        className={
          folded
            ? `overflow-hidden ${long ? "[mask-image:linear-gradient(to_bottom,black_70%,transparent)]" : ""}`
            : undefined
        }
        style={folded ? { maxHeight: height } : undefined}
      >
        <div
          ref={words}
          className="prose max-w-[72ch] text-[16px] leading-[1.55] text-foreground lg:text-[17px] [&_:is(h1,h2,h3,h4)]:font-heading [&_:is(h1,h2,h3,h4)]:font-medium [&_:is(h1,h2,h3,h4,strong,a,blockquote,th)]:text-foreground [&_li]:marker:text-muted-foreground [&>:first-child]:mt-0 [&>:last-child]:mb-0"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
      {folds && long ? (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={`${textLink} mt-2 h-11 cursor-pointer`}
        >
          {open ? "Show less" : "Show more"}
        </button>
      ) : null}
    </section>
  );
}
