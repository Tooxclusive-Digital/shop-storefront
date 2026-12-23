"use client";

import { X } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/shared/ui/sheet";
import { iconButton, outlineButton, solidButton } from "../lib/styles";
import { useReturnFocus } from "../lib/use-return-focus";

/** The filters across a phone's whole screen, with the way back at the bottom. */
export function FilterSheet({
  open,
  onOpenChange,
  count,
  onClear,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  count: number;
  /** Left out when nothing is picked. */
  onClear?: () => void;
  children: React.ReactNode;
}) {
  const focus = useReturnFocus();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        {...focus}
        side="bottom"
        hideClose
        aria-describedby={undefined}
        className="h-dvh gap-0 border-0 bg-background text-[16px] text-foreground lg:hidden"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-border py-2 pr-2 pl-4 md:pl-8">
          <SheetTitle className="font-heading text-[28px] leading-tight font-normal">
            Filter
          </SheetTitle>
          <SheetClose className={iconButton} aria-label="Close">
            <X className="size-6" strokeWidth={1.5} />
          </SheetClose>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 md:px-8">
          {children}
        </div>
        <div className="flex shrink-0 gap-3 border-t border-border px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-8">
          {onClear ? (
            <button
              type="button"
              onClick={onClear}
              className={`${outlineButton} px-5`}
            >
              Clear all
            </button>
          ) : null}
          <SheetClose className={`${solidButton} flex-1 px-4`}>
            <span aria-live="polite">
              {count === 0
                ? "No products match"
                : `Show ${count} ${count === 1 ? "product" : "products"}`}
            </span>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
