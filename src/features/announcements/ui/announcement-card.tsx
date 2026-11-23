"use client";

import { useEffect, useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MdClose } from "react-icons/md";
import type { AnnouncementV1 } from "@/config/types/announcements.types";
import { Button } from "@/shared/ui/button";
import { useSubscribe } from "@/features/newsletter/lib/use-subscribe";
import { CodeToCopy } from "./code-to-copy";

/**
 * An announcement on a phone: a card at the bottom of the screen instead of
 * a popup over the page. A popup that covers a phone's screen as it opens
 * can cost the page its place in Google, and it's in the way. The page
 * stays usable behind it.
 *
 * role="dialog" (not modal) so the chat greeting waits for it to go, as it
 * waits for any window over the page (store-chat.tsx).
 */
export function AnnouncementCard({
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
  const titleId = useId();
  const emails = a.kind === "emails";
  const label = a.button?.label?.trim();
  const href = a.button?.href?.trim();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      data-state="open"
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-[60] rounded-lg border border-border bg-background p-4 text-foreground shadow-lg animate-in fade-in-0 slide-in-from-bottom-4 duration-300"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
      >
        <MdClose className="size-5" />
      </button>

      <div className="flex gap-3 pr-7">
        {a.image?.src ? (
          <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-muted">
            <Image
              src={a.image.src}
              alt={a.image.alt ?? ""}
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <p id={titleId} className="font-heading text-base font-semibold leading-snug">
            {a.title}
          </p>
          {a.message?.trim() ? (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {a.message}
            </p>
          ) : null}
        </div>
      </div>

      {emails ? (
        <EmailRow label={label || "Subscribe"} onDone={onAction} />
      ) : a.discountCode || (label && href) ? (
        <div className="mt-3 flex items-center gap-2">
          {a.discountCode ? (
            <CodeToCopy
              small
              code={a.discountCode.code}
              onCopy={onCopy}
              className="flex-1"
            />
          ) : null}
          {label && href ? (
            <Button
              asChild
              size="lg"
              className={a.discountCode ? "shrink-0" : "w-full"}
            >
              <Link href={href} onClick={onAction}>
                {label}
              </Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function EmailRow({ label, onDone }: { label: string; onDone: () => void }) {
  const [email, setEmail] = useState("");
  const { subscribe, status, message, honeypotRef } = useSubscribe("popup");

  if (status === "success") {
    return (
      <p className="mt-3 text-sm font-medium">
        You’re on the list. Thank you.
      </p>
    );
  }

  return (
    <>
      <form
        className="mt-3 flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await subscribe(email)) onDone();
        }}
      >
        <input
          ref={honeypotRef}
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className="hidden"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          aria-label="Email address"
          // 16px so iOS doesn't zoom the page on focus.
          className="h-10 min-w-0 flex-1 rounded-xs border border-border bg-background px-3 text-base text-foreground placeholder:text-muted-foreground focus:border-foreground/30 focus:outline-none"
        />
        <Button type="submit" size="lg" disabled={status === "loading"}>
          {status === "loading" ? "…" : label}
        </Button>
      </form>
      {status === "error" && message ? (
        <p className="mt-2 text-sm text-destructive">{message}</p>
      ) : null}
    </>
  );
}
