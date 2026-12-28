"use client";

import { useEffect, useState } from "react";
import type { StorefrontOpeningHours } from "@/features/Services/types/booking-profile";
import type { AvailableSlot } from "@/features/Services/actions/services";
import { formatTime } from "@/features/Services/lib/opening-hours";
import { fromDateKey, toDateKey } from "@/features/Services/lib/booking-dates";

/** Asked once per page view, however many places on the page want it. */
const asked = new Map<string, Promise<AvailableSlot[]>>();

export function freeSlots(slug: string, day: string) {
  const key = `${slug}:${day}`;
  let answer = asked.get(key);
  if (!answer) {
    answer = fetch(`/api/storefront-services/${slug}/availability?date=${day}`)
      .then(async (res) => {
        if (!res.ok) return [];
        const json = await res.json();
        const now = Date.now();
        return ((json?.data ?? json) as AvailableSlot[]).filter(
          (s) => new Date(s.startAt).getTime() > now,
        );
      })
      .catch(() => []);
    asked.set(key, answer);
    // Times go; a page left open asks again.
    setTimeout(() => asked.delete(key), 60_000);
  }
  return answer;
}

/** Today's date where the shop is, as YYYY-MM-DD. */
export function todayThere(timezone: string | null) {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone ?? undefined,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return toDateKey(new Date());
  }
}

/** Today and the days after it that the shop is open, within a week. */
export function openDays(
  hours: StorefrontOpeningHours[],
  today: string,
  most = 7,
) {
  const known = hours.some((h) => h.open);
  const day = fromDateKey(today);
  const days: string[] = [];
  for (let i = 0; i < 7 && days.length < most; i++) {
    if (!known || hours.some((h) => h.open && h.dayOfWeek === day.getDay()))
      days.push(toDateKey(day));
    day.setDate(day.getDate() + 1);
  }
  return days;
}

/** "today", "tomorrow" or "Saturday". */
export function dayName(day: string, today: string) {
  if (day === today) return "today";
  const next = fromDateKey(today);
  next.setDate(next.getDate() + 1);
  if (day === toDateKey(next)) return "tomorrow";
  return new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(
    fromDateKey(day),
  );
}

/** A slot's time on the shop's clock, e.g. "9:30". */
export function clockThere(iso: string, timezone: string | null) {
  return formatTime(
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone ?? undefined,
    }).format(new Date(iso)),
  );
}

/**
 * When a service is next free, optionally with one person: the day and the
 * first time on it. Null while looking, and when nothing is free soon.
 */
export function useNextFree({
  slug,
  personId,
  hours,
  timezone,
}: {
  slug?: string;
  personId?: string;
  hours: StorefrontOpeningHours[];
  timezone: string | null;
}) {
  const [next, setNext] = useState<{ day: string; time: string } | null>(null);

  useEffect(() => {
    if (!slug) return;
    let left = false;
    const look = async () => {
      const today = todayThere(timezone);
      for (const day of openDays(hours, today)) {
        const first = (await freeSlots(slug, day))
          .filter((s) => !personId || s.resourceId === personId)
          .map((s) => s.startAt)
          .sort()[0];
        if (left) return;
        if (first) {
          setNext({
            day: dayName(day, today),
            time: clockThere(first, timezone),
          });
          return;
        }
      }
    };
    void look();
    return () => {
      left = true;
    };
    // Looked up once: the service and hours don't change on the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return next;
}
