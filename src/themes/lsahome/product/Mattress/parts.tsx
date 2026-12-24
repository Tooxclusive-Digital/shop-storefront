"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { h2 } from "../../home/bed/styles";

export const band = "px-(--pad) py-[clamp(36px,4.5vw,68px)] scroll-mt-14";

export const heading = cn(
  h2,
  "text-[34px] leading-none md:text-[clamp(38px,3.9vw,60px)] md:leading-none",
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
      <summary className="flex min-h-15 cursor-pointer list-none items-center justify-between gap-5 py-2 text-[17px] leading-[1.4] font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          aria-hidden
          className="size-5.5 shrink-0 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="max-w-170 pb-6 text-muted-foreground">{children}</div>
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
