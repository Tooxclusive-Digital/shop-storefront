"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { loadBookingDraft, type BookingDraft } from "@/features/Services/lib/booking-draft";

/**
 * Site-wide pill so a guest who navigated away mid-booking (or refreshed)
 * can get back to it from anywhere — not just the service page itself,
 * since that's the whole point of persisting past a single page.
 */
export function ResumeBookingBanner() {
  const pathname = usePathname();
  const [draft, setDraft] = useState<BookingDraft | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(loadBookingDraft());
  }, [pathname]);

  if (!draft || dismissed) return null;

  // Don't show it while already on the page it belongs to — the booking
  // flow itself is the "resume" experience there.
  if (pathname === `/services/${draft.serviceSlug}`) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 px-4">
      <div className="flex items-center gap-3 rounded-full border bg-background px-4 py-2.5 shadow-lg">
        <span className="text-sm text-foreground">
          Resume booking — <strong className="font-medium">{draft.serviceName}</strong>
        </span>
        <Button asChild variant="default" size="sm">
          <Link href={`/services/${draft.serviceSlug}`}>Continue</Link>
        </Button>
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => {
            setDismissed(true);
          }}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
