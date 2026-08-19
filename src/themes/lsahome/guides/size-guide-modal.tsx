"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { GuideEntryV1 } from "@/config/types/pages/Guides/guides.types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";
import { GuideSections } from "./guide-sections";

/**
 * Opens the size guide in place on the PDP, so a shopper checking
 * dimensions never loses their position in the buying flow.
 *
 * The standalone /guides/<slug> pages still exist and stay crawlable —
 * they carry LSA's search traffic and their own 301s from the old
 * Shopify URLs. This is a second surface over the same config, not a
 * replacement, and it links out for anyone who wants to read or share
 * the full page.
 */
export function SizeGuideModal({
  entry,
  children,
}: {
  entry: GuideEntryV1;
  /** The trigger — styled by the caller so it matches its neighbours. */
  children: React.ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent
        // max-w-none on both breakpoints: the shared DialogContent base
        // sets sm:max-w-lg, which any dialog has to override explicitly.
        // Three side-by-side size tables need the room — at max-w-3xl the
        // wider ones scrolled horizontally inside an otherwise empty
        // dialog.
        //
        // overflow-x-hidden, overflow-y-auto: setting only the y axis
        // leaves x at `visible`, which the browser promotes to `auto`
        // whenever the other axis scrolls — so any content a pixel too
        // wide gave the dialog its own horizontal bar across the bottom.
        // The tables scroll sideways inside their own containers, so the
        // dialog itself never needs to. The vertical bar stays visible:
        // it is the only cue that there is more guide below the fold.
        className="
          max-h-[90vh] w-[92%] overflow-y-auto overflow-x-hidden
          max-w-none sm:max-w-none xl:w-[80%] xl:max-w-6xl
          rounded-xs p-6 md:p-10
        "
      >
        <DialogTitle className="font-heading text-xl font-semibold text-foreground md:text-2xl">
          {entry.title}
        </DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">
          {entry.summary}
        </DialogDescription>

        {/* Same renderer the guide page uses, so the modal and the page
            can never disagree on a measurement. */}
        <GuideSections
          sections={entry.sections ?? []}
          headingLevel="h3"
          className="mt-6"
        />

        <Link
          href={`/guides/${entry.slug}`}
          className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
        >
          Open full guide
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </DialogContent>
    </Dialog>
  );
}
