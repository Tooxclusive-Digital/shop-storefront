import type {
  StorefrontBookingLocation,
  StorefrontOpeningHours,
} from "@/features/Services/types/booking-profile";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// Monday first, as a week reads on a shop door.
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

/** "9:00" rather than "09:00". */
export function formatTime(hhmm: string) {
  return hhmm.replace(/^0(\d)/, "$1");
}

function timeRange(h: StorefrontOpeningHours) {
  return h.open && h.close
    ? `${formatTime(h.open)} to ${formatTime(h.close)}`
    : "Closed";
}

/**
 * The week as rows for an opening-hours list, with neighbouring days that
 * keep the same hours joined: "Tuesday to Friday · 9:00 to 19:00".
 */
export function groupOpeningHours(
  hours: StorefrontOpeningHours[],
): { days: string; time: string }[] {
  const byDay = new Map(hours.map((h) => [h.dayOfWeek, h]));
  const rows: { from: number; to: number; time: string }[] = [];

  for (const day of WEEK_ORDER) {
    const h = byDay.get(day) ?? { dayOfWeek: day, open: null, close: null };
    const time = timeRange(h);
    const last = rows.at(-1);
    if (last && last.time === time) last.to = day;
    else rows.push({ from: day, to: day, time });
  }

  return rows.map((r) => ({
    days:
      r.from === r.to
        ? DAY_NAMES[r.from]
        : `${DAY_NAMES[r.from]} to ${DAY_NAMES[r.to]}`,
    time: r.time,
  }));
}

/** Today's weekday (0 = Sunday) in the store's timezone. */
function todayIn(timezone: string | null, now = new Date()) {
  if (!timezone) return now.getDay();
  try {
    const name = new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      timeZone: timezone,
    }).format(now);
    const day = DAY_NAMES.indexOf(name);
    return day === -1 ? now.getDay() : day;
  } catch {
    return now.getDay();
  }
}

/** "Open today, 9:00 to 19:00" or "Closed today"; null with no hours set. */
export function todayLine(
  hours: StorefrontOpeningHours[],
  timezone: string | null,
  now = new Date(),
): string | null {
  if (!hours.some((h) => h.open)) return null;
  const today = hours.find((h) => h.dayOfWeek === todayIn(timezone, now));
  return today?.open && today.close
    ? `Open today, ${formatTime(today.open)} to ${formatTime(today.close)}`
    : "Closed today";
}

/** The address on one line, e.g. "Admiralty Way, Lekki, Lagos". */
export function addressLine(location: StorefrontBookingLocation | null) {
  if (!location) return null;
  const parts = [
    location.addressLine,
    location.city,
    location.region,
    location.postalCode,
  ]
    .map((p) => p?.trim())
    .filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

/** The neighbourhood for a short facts line: city, else the region. */
export function areaLine(location: StorefrontBookingLocation | null) {
  return location?.city?.trim() || location?.region?.trim() || null;
}
