"use client";

import Image from "next/image";
import Link from "next/link";
import { MdClose } from "react-icons/md";
import type { AnnouncementV1 } from "@/config/types/announcements.types";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { CodeToCopy } from "./code-to-copy";

/**
 * An offer on a computer or tablet: a popup in the middle of the page, with
 * the merchant's image, words, a code to copy and a button. Escape, the
 * cross or a click outside closes it.
 */
export function OfferPopup({
  announcement: a,
  onClose,
  onAction,
  onCopy,
}: {
  announcement: AnnouncementV1;
  onClose: () => void;
  onAction: () => void;
  onCopy: () => void;
}) {
  const label = a.button?.label?.trim();
  const href = a.button?.href?.trim();

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="w-[88%] max-w-md gap-0 overflow-hidden rounded-xs bg-background p-0 sm:max-w-md"
      >
        {a.image?.src ? (
          <div className="relative aspect-[16/9] w-full bg-muted">
            <Image
              src={a.image.src}
              alt={a.image.alt ?? ""}
              fill
              sizes="448px"
              className="object-cover"
            />
          </div>
        ) : null}

        <DialogClose
          aria-label="Close"
          className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-opacity hover:opacity-80"
        >
          <MdClose className="size-5" />
        </DialogClose>

        <div className="px-6 pb-8 pt-8 text-center md:px-10">
          <DialogTitle className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
            {a.title}
          </DialogTitle>
          <DialogDescription
            className={
              a.message?.trim()
                ? "mx-auto mt-3 max-w-sm whitespace-pre-line text-sm leading-relaxed text-muted-foreground"
                : "sr-only"
            }
          >
            {a.message?.trim() || a.title}
          </DialogDescription>

          {a.discountCode || (label && href) ? (
            <div className="mt-6 space-y-3">
              {a.discountCode ? (
                <CodeToCopy code={a.discountCode.code} onCopy={onCopy} />
              ) : null}
              {label && href ? (
                <Button asChild className="w-full">
                  <Link href={href} onClick={onAction}>
                    {label}
                  </Link>
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
