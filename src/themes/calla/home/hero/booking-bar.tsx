"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { todayISO } from "@/features/Services/lib/booking-dates";

type Group = {
  name: string;
  services: { id: string; slug: string; name: string; price: string }[];
};
type Person = { id: string; name: string; serviceIds: string[] };

const noChange = () => () => {};

const FIELD =
  "block border-b border-border px-5 py-3.5 focus-within:bg-muted md:border-r md:border-b-0 md:px-6 md:py-4";
const LABEL = "block text-[14px] text-muted-foreground";
const INPUT =
  "mt-0.5 block h-7 w-full min-w-0 cursor-pointer appearance-none truncate bg-transparent text-[17px] font-semibold text-foreground outline-none md:text-[18px]";

/**
 * The start of a booking: which service, with whom, on what day. It opens
 * that service with the person and day already chosen. Who only shows when
 * two or more people do the service.
 */
export function BookingBar({
  groups,
  team,
  label,
}: {
  groups: Group[];
  team: Person[];
  label: string;
}) {
  const router = useRouter();
  const services = groups.flatMap((g) => g.services);
  const [slug, setSlug] = useState(services[0]?.slug ?? "");
  const [withId, setWithId] = useState("");
  // Known only in the browser: the server's today can be another day.
  const today = useSyncExternalStore(noChange, todayISO, () => "");
  const [picked, setDate] = useState<string | null>(null);
  const date = picked ?? today;

  const service = services.find((s) => s.slug === slug);
  const people = team.filter(
    (m) => service && m.serviceIds.includes(service.id),
  );
  const chosen = people.some((m) => m.id === withId) ? withId : "";

  return (
    <form
      action={`/services/${slug}`}
      onSubmit={(e) => {
        e.preventDefault();
        const query = new URLSearchParams();
        if (chosen) query.set("with", chosen);
        if (date) query.set("date", date);
        const q = query.toString();
        router.push(`/services/${slug}${q ? `?${q}` : ""}`);
      }}
      className={`grid bg-background text-foreground ${
        people.length > 1
          ? "md:grid-cols-[1.3fr_1fr_1fr_1fr]"
          : "md:grid-cols-[1.6fr_1fr_1fr]"
      }`}
    >
      <label className={FIELD}>
        <span className={LABEL}>Service</span>
        <select
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className={INPUT}
        >
          {groups.map((g) => {
            const options = g.services.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}, {s.price}
              </option>
            ));
            return g.name ? (
              <optgroup key={g.name} label={g.name}>
                {options}
              </optgroup>
            ) : (
              options
            );
          })}
        </select>
      </label>
      {people.length > 1 ? (
        <label className={FIELD}>
          <span className={LABEL}>With</span>
          <select
            name="with"
            value={chosen}
            onChange={(e) => setWithId(e.target.value)}
            className={INPUT}
          >
            <option value="">Anyone free</option>
            {people.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label className={FIELD}>
        <span className={LABEL}>Day</span>
        <input
          type="date"
          name="date"
          min={today || undefined}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={INPUT}
        />
      </label>
      <button
        type="submit"
        className="min-h-15 cursor-pointer bg-secondary px-6 text-[17px] font-semibold text-secondary-foreground hover:opacity-90 md:min-h-20 md:text-[18px]"
      >
        {label}
      </button>
    </form>
  );
}
