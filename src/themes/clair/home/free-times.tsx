"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { StorefrontOpeningHours } from "@/features/Services/types/booking-profile";
import type { AvailableSlot } from "@/features/Services/actions/services";
import {
  clockThere,
  dayName,
  freeSlots,
  openDays,
  todayThere,
} from "@/themes/booking/free-slots";

type Shown = { slug: string; name: string; line: string };

/** Times shown per service, and how many open days ahead to look. */
const TIMES = 3;
const DAYS_AHEAD = 3;

/** Up to three different times, spread through the day. */
function spread(slots: AvailableSlot[]) {
  const times = [...new Set(slots.map((s) => s.startAt))].sort();
  if (times.length <= TIMES) return times;
  return Array.from(
    { length: TIMES },
    (_, i) => times[Math.round((i * (times.length - 1)) / (TIMES - 1))]!,
  );
}

/**
 * A few services and the next times each is really free: today's, or the
 * next open day's when today is full. A time opens the service with it
 * already chosen. With nothing free soon, each service just links to its
 * own calendar.
 */
export function FreeTimes({
  services,
  hours,
  timezone,
  linkLabel,
}: {
  services: Shown[];
  hours: StorefrontOpeningHours[];
  timezone: string | null;
  linkLabel: string;
}) {
  const [found, setFound] = useState<{
    day: string;
    today: string;
    times: Record<string, string[]>;
  } | null>(null);
  const [looking, setLooking] = useState(true);

  useEffect(() => {
    let left = false;
    const look = async () => {
      const today = todayThere(timezone);
      for (const day of openDays(hours, today, DAYS_AHEAD)) {
        const all = await Promise.all(
          services.map(async (s) => spread(await freeSlots(s.slug, day))),
        );
        if (left) return;
        if (all.some((t) => t.length)) {
          setFound({
            day,
            today,
            times: Object.fromEntries(
              services.map((s, i) => [s.slug, all[i]!]),
            ),
          });
          break;
        }
      }
      if (!left) setLooking(false);
    };
    void look();
    return () => {
      left = true;
    };
    // Looked up once: the services and hours don't change on the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clock = (iso: string) => clockThere(iso, timezone);
  const chip =
    "inline-flex min-h-11 min-w-16 items-center justify-center rounded-lg bg-secondary px-3 text-[16px] font-semibold text-secondary-foreground";

  return (
    <div className="mt-8 rounded-2xl bg-background px-5 pt-5 pb-2 text-foreground md:mt-9 md:px-6">
      <div className="mb-3.5 flex items-baseline justify-between gap-3">
        <h2 className="text-[18px] font-semibold" aria-live="polite">
          {found
            ? `Free ${dayName(found.day, found.today)}`
            : looking
              ? "Finding free times"
              : "Book a time"}
        </h2>
        <Link
          href="/services"
          className="text-[16px] font-semibold underline underline-offset-4 hover:decoration-2"
        >
          {linkLabel}
        </Link>
      </div>
      {services.map((s) => {
        const times = found?.times[s.slug] ?? [];
        return (
          <div
            key={s.slug}
            className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5 border-t border-border py-4"
          >
            <div className="min-w-0">
              <Link
                href={`/services/${s.slug}`}
                className="text-[18px] font-semibold underline-offset-4 hover:underline"
              >
                {s.name}
              </Link>
              <p className="text-[15px] text-muted-foreground">{s.line}</p>
            </div>
            <div className="flex min-h-11 gap-2">
              {looking && !found ? (
                Array.from({ length: TIMES }, (_, i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    className={`${chip} opacity-60`}
                  />
                ))
              ) : times.length ? (
                times.map((t) => (
                  <Link
                    key={t}
                    href={`/services/${s.slug}?date=${found!.day}&at=${encodeURIComponent(t)}`}
                    aria-label={`${s.name} at ${clock(t)}`}
                    className={`${chip} hover:bg-foreground hover:text-background`}
                  >
                    {clock(t)}
                  </Link>
                ))
              ) : (
                <Link
                  href={`/services/${s.slug}`}
                  className={`${chip} hover:bg-foreground hover:text-background`}
                >
                  {found ? "Another day" : "Pick a day"}
                </Link>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
