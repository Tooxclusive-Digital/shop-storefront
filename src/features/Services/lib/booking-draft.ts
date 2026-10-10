/**
 * Resumable booking draft — plain localStorage, not a slot hold. This only
 * lets a guest who navigated away (or refreshed) pick back up where they
 * left off; it never reserves the slot server-side, so it can go stale if
 * the slot is taken by someone else in the meantime.
 */

const STORAGE_KEY = "booking-draft";
const MAX_AGE_MS = 24 * 60 * 60 * 1000; // a day is long enough to be useful, short enough that stale slots are rare

export type BookingDraft = {
  serviceSlug: string;
  serviceName: string;
  savedAt: number; // Date.now()

  date: string; // YYYY-MM-DD
  selectedSlot: { startAt: string; resourceId: string } | null;

  guestName: string;
  guestEmail: string;
  guestPhone: string;

  selectedAddonIds: string[];
  addonResponses: Record<string, string>;
};

export function saveBookingDraft(draft: Omit<BookingDraft, "savedAt">) {
  if (typeof window === "undefined") return;
  try {
    const payload: BookingDraft = { ...draft, savedAt: Date.now() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage can throw in private browsing / when full — losing the draft
    // just means no resume banner, not a broken booking flow.
  }
}

export function loadBookingDraft(): BookingDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const draft = JSON.parse(raw) as BookingDraft;
    if (Date.now() - draft.savedAt > MAX_AGE_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    // A draft whose slot has already passed is useless — dropping it here
    // means the banner never offers to resume a booking for a time that's
    // already gone.
    if (
      draft.selectedSlot &&
      new Date(draft.selectedSlot.startAt) < new Date()
    ) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return draft;
  } catch {
    return null;
  }
}

export function clearBookingDraft() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // no-op
  }
}
