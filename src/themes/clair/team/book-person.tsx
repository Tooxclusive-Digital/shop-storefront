"use client";

import type { StorefrontOpeningHours } from "@/features/Services/types/booking-profile";
import { useNextFree } from "@/themes/booking/free-slots";

/** The words of a person's link: "Free today", or "Book with Ada". */
export function BookPerson({
  first,
  ...look
}: {
  first: string;
  personId: string;
  slug?: string;
  hours: StorefrontOpeningHours[];
  timezone: string | null;
}) {
  const next = useNextFree(look);
  return next ? (
    <>
      Free {next.day}
      <span className="sr-only">, book with {first}</span>
    </>
  ) : (
    <>Book with {first}</>
  );
}
