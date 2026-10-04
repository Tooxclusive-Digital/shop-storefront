/** "3 Oct, 8:31 am" */
export function formatOrderTime(value: string) {
  return new Date(value).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** "3 October 2026" */
export function formatOrderDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { dateStyle: "long" });
}

/** Pickup states are stored as typed ("LAGOS"); show them as a name. */
export function tidyPlaceName(value: string) {
  return value === value.toUpperCase()
    ? value.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
    : value;
}
