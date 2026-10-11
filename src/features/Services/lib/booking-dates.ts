// Calendar-date helpers for the booking steps, shared by every theme's
// booking panel.

/**
 * Local calendar date as YYYY-MM-DD. Deliberately not
 * toISOString().slice(0,10) — that converts to UTC first, so anyone west of
 * UTC in the evening gets tomorrow's date as "today".
 */
export function toDateKey(d: Date) {
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function todayISO() {
  return toDateKey(new Date());
}

/** Parses YYYY-MM-DD as a LOCAL date (new Date(str) would treat it as UTC). */
export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
