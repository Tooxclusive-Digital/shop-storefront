"use client";

import { useState } from "react";
import Image from "next/image";
import type { NewsletterPopupConfigV1 } from "@/config/types/pages/Newsletter/newsletter-popup.types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { useSubscribe } from "../lib/use-subscribe";
import { useNewsletterPopupTrigger } from "../lib/use-newsletter-popup-trigger";

/**
 * Newsletter capture, shown once a visitor has engaged.
 *
 * Opens on scroll depth or exit intent — never on a timer, and never
 * before someone has seen anything. Dismissal is remembered for 30 days,
 * and subscribing suppresses it permanently.
 *
 * Deliberately no "do not show this again" checkbox: closing the dialog
 * is already that signal, and asking someone to tick a box to stop being
 * interrupted puts the work on the wrong party.
 */
export function NewsletterPopup({
  config,
  logoUrl,
  storeName = "",
}: {
  config?: NewsletterPopupConfigV1;
  /** Falls back to the eyebrow text when the theme has no logo. */
  logoUrl?: string;
  storeName?: string;
}) {
  const [email, setEmail] = useState("");
  const [neverShow, setNeverShow] = useState(false);
  const { subscribe, status, message, honeypotRef } = useSubscribe("popup");
  const { open, close } = useNewsletterPopupTrigger({
    enabled: config?.enabled === true,
    scrollThreshold: config?.scrollThreshold ?? 0.5,
  });

  if (config?.enabled !== true) return null;

  const succeeded = status === "success";

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Any close — backdrop, escape, the button — counts as a
        // dismissal, so the 30-day suppression is recorded either way.
        if (!next) close(neverShow);
      }}
    >
      {/* Narrower and sat higher than centre: a centred dialog this tall
          pushes its top edge close to the viewport top on short screens,
          and top-[8%] keeps it clear of both edges. translate-y-0
          overrides the base component's vertical centring. */}
      <DialogContent className="top-[8%] w-[88%] max-w-md translate-y-0 overflow-hidden rounded-xs p-0 sm:max-w-md">
        <div className="px-6 pb-8 pt-14 text-center md:px-10">
          {/* Logo leads, as in the reference — the brand introduces the
              ask rather than the ask introducing itself. */}
          {logoUrl ? (
            <div className="relative mx-auto mb-8 h-12 w-40">
              <Image
                src={logoUrl}
                alt={storeName}
                fill
                sizes="160px"
                className="object-contain"
              />
            </div>
          ) : config.eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {config.eyebrow}
            </p>
          ) : null}

          <DialogTitle className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
            {succeeded
              ? "You're on the list"
              : (config.title ?? "Join our list")}
          </DialogTitle>

          <DialogDescription className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {succeeded
              ? "Thanks for subscribing — look out for our next note."
              : (config.description ??
                "New arrivals, care guides and private sales, straight to your inbox.")}
          </DialogDescription>

          {/* "Close", not "Continue shopping": the button dismisses the
              dialog and leaves the shopper where they already were, so a
              label implying navigation would misdescribe it. */}
          {succeeded ? (
            <Button className="mt-6" onClick={() => close()}>
              Close
            </Button>
          ) : (
            <>
              <form
                className="mt-6 flex flex-col gap-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  await subscribe(email);
                }}
              >
                {/* Honeypot: hidden from people, filled by bots. */}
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
                  placeholder={config.placeholder ?? "Email address"}
                  aria-label="Email address"
                  className="h-11 w-full rounded-xs border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/30 focus:outline-none"
                />

                <div className="flex gap-3">
                  {/* Decline sits beside the action, as in the reference,
                      but outlined rather than equally filled — findable
                      without competing for the click. */}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => close(neverShow)}
                    className="flex-1 border-border bg-background text-foreground transition-colors duration-300 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    {config.dismissLabel ?? "No thanks"}
                  </Button>
                  <Button
                    type="submit"
                    disabled={status === "loading"}
                    className="flex-1"
                  >
                    {status === "loading"
                      ? "Subscribing…"
                      : (config.ctaLabel ?? "Subscribe")}
                  </Button>
                </div>
              </form>

              {status === "error" && message ? (
                <p className="mt-3 text-sm text-destructive">{message}</p>
              ) : null}

              {/* Opting out permanently, as in the reference. Closing
                  still suppresses for 30 days on its own — this is for
                  someone who wants it gone for good. */}
              <label className="mt-6 flex cursor-pointer items-center justify-center gap-2 text-xs text-muted-foreground">
                <Checkbox
                  checked={neverShow}
                  onCheckedChange={(v) => setNeverShow(v === true)}
                  className="size-4"
                />
                Don&apos;t show this again
              </label>

              {config.footnote ? (
                <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
                  {config.footnote}
                </p>
              ) : null}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
