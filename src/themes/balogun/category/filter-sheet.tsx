"use client";

import { X } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/shared/ui/sheet";
import { useReturnFocus } from "../../adire/lib/use-return-focus";
import { heading, iconButton, outlineButton, solidButton } from "../lib/styles";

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
        className="h-dvh gap-0 border-0 bg-background text-[15px] text-foreground lg:hidden"
      >
        <div className="flex h-15 shrink-0 items-center justify-between pr-1 pl-3.5 md:pl-6">
          <SheetTitle className={`${heading} text-[24px] leading-tight`}>
            Filters
          </SheetTitle>
          <SheetClose className={iconButton} aria-label="Close">
            <X className="size-[22px]" strokeWidth={1.8} />
          </SheetClose>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 md:px-6">
          {children}
        </div>
        <div className="flex shrink-0 gap-2.5 border-t border-border px-3.5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6">
          {onClear ? (
            <button type="button" onClick={onClear} className={outlineButton}>
              Clear all
            </button>
          ) : null}
          <SheetClose className={`${solidButton} flex-1`}>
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
