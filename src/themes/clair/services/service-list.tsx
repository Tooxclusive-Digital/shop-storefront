"use client";

import { useState } from "react";
import Link from "next/link";
import type {
  StorefrontService,
  StorefrontServiceCategory,
} from "@/features/Services/types/services";
import { formatServicePrice } from "@/features/Services/ui/service-card";
import { formatDuration } from "@/features/Services/lib/format-duration";
import { groupServices } from "@/themes/calla/services/services-menu";
import { ClockIcon } from "../ui/icons";
import { LABEL } from "../ui/section";

const ALL = "__all__";

/**
 * Clair's services and prices: a row per service (name and a line about
 * it, how long, the price and any deposit, and Book), under its category.
 * Pills along the top narrow it to one category.
 */
export function ClairServiceList({
  services,
  categories,
  withId,
}: {
  services: StorefrontService[];
  categories: StorefrontServiceCategory[];
  /** A team member to have chosen when the service opens. */
  withId?: string;
}) {
  const groups = groupServices(services, categories);
  const [active, setActive] = useState(ALL);
  if (!groups.length) return null;

  const shown = active === ALL ? groups : groups.filter((g) => g.id === active);
  const named = groups.filter((g) => g.name);

  return (
    <div>
      {named.length > 1 ? (
        <div
          role="tablist"
          aria-label="Service categories"
          className="-mx-4 mb-2 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {[{ id: ALL, name: "All" }, ...named].map((g) => {
            const on = active === g.id;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActive(g.id)}
                className={`min-h-10 shrink-0 rounded-full border px-4.5 text-sm font-medium ${
                  on
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background hover:border-foreground"
                }`}
              >
                {g.name}
              </button>
            );
          })}
        </div>
      ) : null}

      {shown.map((group) => (
        <div key={group.id}>
          {group.name ? (
            <h3 className={`${LABEL} mt-10 border-b border-foreground pb-3`}>
              {group.name}
            </h3>
          ) : null}
          {group.items.map((s) => {
            const href = `/services/${s.slug}${withId ? `?with=${withId}` : ""}`;
            return (
              <div
                key={s.id}
                className="flex items-center justify-between gap-4 border-b border-border py-4 md:grid md:grid-cols-[minmax(0,1fr)_140px_150px_96px] md:gap-5 md:py-5.5"
              >
                <div className="min-w-0">
                  <Link
                    href={href}
                    className="text-base font-semibold hover:underline md:text-lg"
                  >
                    {s.name}
                  </Link>
                  {s.description ? (
                    <p className="mt-1 hidden text-[15px] leading-normal text-muted-foreground md:line-clamp-2 md:block">
                      {s.description}
                    </p>
                  ) : null}
                  <p className="mt-0.5 text-sm text-muted-foreground md:hidden">
                    {formatDuration(s.durationMinutes)} ·{" "}
                    {formatServicePrice(s)}
                  </p>
                </div>
                <div className="hidden items-center gap-1.5 text-[15px] md:flex">
                  <ClockIcon className="size-4" />
                  {formatDuration(s.durationMinutes)}
                </div>
                <div className="hidden md:block">
                  <div className="text-[17px] font-semibold">
                    {formatServicePrice(s)}
                  </div>
                  {s.depositPercent ? (
                    <div className="mt-0.5 text-[13px] text-muted-foreground">
                      {s.depositPercent}% deposit
                    </div>
                  ) : null}
                </div>
                <div className="shrink-0">
                  <Link
                    href={href}
                    className="inline-flex min-h-10 items-center justify-center rounded-full border border-border px-4 text-sm font-semibold hover:bg-muted"
                  >
                    Book
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
