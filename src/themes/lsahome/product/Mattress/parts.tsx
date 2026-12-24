"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { h2, h3 } from "../../home/bed/styles";

export const band = "px-(--pad) py-[clamp(30px,3.6vw,54px)] scroll-mt-14";

/** A step down from the home page's: there is a lot to read here. */
export const heading = cn(
  h2,
  "text-[27px] leading-[1.05] md:text-[clamp(28px,2.6vw,38px)] md:leading-[1.05]",
);
export const smallHeading = cn(
  h3,
  "text-xl leading-[1.15] md:text-[clamp(20px,1.6vw,24px)] md:leading-[1.15]",
);

/** A question, or a reason, with its answer under it. */
export function Answer({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <details className={cn("group border-t border-foreground/15", className)}>
      <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-5 py-2 text-base leading-[1.4] font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          aria-hidden
          className="size-5.5 shrink-0 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="max-w-170 pb-5 text-muted-foreground">{children}</div>
    </details>
  );
}

/** Folded away on a phone until it's asked for; always open from tablets
 *  up, where there is room for it. */
export function PhoneFold({
  title,
  children,
  className,
  titleClassName,
}: {
  title: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  titleClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 text-left font-semibold md:hidden",
          titleClassName,
        )}
      >
        {title}
        <ChevronDown
          aria-hidden
          className={cn("size-5 transition-transform", open && "rotate-180")}
        />
      </button>
      <div className={cn(!open && "max-md:hidden")}>{children}</div>
    </div>
  );
}
