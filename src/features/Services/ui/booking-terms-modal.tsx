"use client";

import { AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { BookingTermsBody } from "@/features/Services/ui/booking-terms-body";
import type { BookingTermsConfig } from "@/features/Services/config/booking-terms";

/**
 * Booking terms as a modal — reference content the guest reads and closes
 * without leaving the booking flow. Previously this was a target="_blank"
 * link to /pages/booking-tos, which sent them off-page mid-booking.
 *
 * The standalone page still exists (it's what the confirmation email links
 * to, and it's indexable); both render from the same
 * buildBookingTermsSections source so they can't drift.
 */
export function BookingTermsModal({
  open,
  onClose,
  storeName,
  terms,
  /** Called when the guest accepts from inside the modal. */
  onAccept,
}: {
  open: boolean;
  onClose: () => void;
  storeName: string;
  terms?: BookingTermsConfig;
  onAccept?: () => void;
}) {
  const isDraft = !terms?.html?.trim();

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-0 p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-border p-5 text-left">
          <DialogTitle className="font-heading text-xl">
            Booking Terms &amp; Conditions
          </DialogTitle>
          <DialogDescription className="text-sm">
            How appointments with {storeName} are booked, changed and
            cancelled.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {/* Only shown while falling back to in-code placeholder terms. */}
          {isDraft && (
            <div className="mb-6 flex items-start gap-3 border border-amber-300 bg-amber-50 p-3">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden
              />
              <p className="text-sm leading-relaxed text-amber-900">
                <strong>Draft:</strong> generic placeholder terms. Highlighted
                values still need confirming before they are binding.
              </p>
            </div>
          )}

          <BookingTermsBody terms={terms} storeName={storeName} />
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-border p-5 sm:flex-row sm:justify-end">
          <Button variant="pillClean" onClick={onClose}>
            Close
          </Button>
          {onAccept && (
            <Button
              variant="pill"
              onClick={() => {
                onAccept();
                onClose();
              }}
            >
              Accept &amp; continue
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
