"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type {
  StorefrontService,
  StorefrontServiceCategory,
} from "@/features/Services/types/services";
import { formatServicePrice } from "@/features/Services/ui/service-card";
import { formatDuration } from "@/features/Services/lib/format-duration";
import { groupServices } from "@/themes/calla/services/services-menu";
import { oneOfEach } from "@/themes/booking/one-of-each";
import { useNextFree } from "@/themes/booking/free-slots";
import type { StorefrontOpeningHours } from "@/features/Services/types/booking-profile";
import { SampleTag } from "@/features/preview/sample-tag";

const ALL = "__all__";

type Clock = { hours: StorefrontOpeningHours[]; timezone: string | null };

/** "Next free today 12:00"; keeps its line while looking. */
function NextFree({ slug, clock }: { slug: string; clock: Clock }) {
  const next = useNextFree({ slug, ...clock });
  return (
    <span className="mt-1 block min-h-5.5 text-[15px] font-semibold text-primary">
      {next ? `Next free ${next.day} ${next.time}` : null}
    </span>
  );
}

/** One service: its photo when it has one, what it is, the price and Book. */
function ServiceRow({
  service: s,
  withId,
  clock,
}: {
  service: StorefrontService;
  withId?: string;
  /** On the homepage: also say when it is next free. */
  clock?: Clock;
}) {
  const line = [
    formatDuration(s.durationMinutes),
    s.depositPercent ? `${s.depositPercent}% deposit` : null,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <Link
      href={`/services/${s.slug}${withId ? `?with=${withId}` : ""}`}
      className="group flex items-center gap-3.5 border-t border-border py-4 md:gap-6 md:py-4.5"
    >
      {s.imageUrl ? (
        <span className="relative block size-18 shrink-0 overflow-hidden rounded-xl bg-muted md:size-26">
          <Image
            src={s.imageUrl}
            alt=""
            fill
            sizes="104px"
            className="object-cover"
          />
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block text-[18px] leading-snug font-semibold tracking-[-0.01em] md:text-[21px]">
          {s.name}
          <SampleTag of={s} inline />
        </span>
        {clock ? (
          <>
            <span className="mt-0.5 line-clamp-2 text-[16px] leading-normal text-muted-foreground">
              {s.description ? (
                <span className="max-md:hidden">{s.description} </span>
              ) : null}
              {formatDuration(s.durationMinutes)}
            </span>
            {s.isBookableOnline ? (
              <NextFree slug={s.slug} clock={clock} />
            ) : null}
          </>
        ) : null}
        {!clock && s.description ? (
          <span className="mt-0.5 line-clamp-2 text-[16px] leading-normal text-muted-foreground max-md:hidden">
            {s.description}
          </span>
        ) : null}
        {clock ? null : (
          <span className="mt-1 block text-[15px] text-muted-foreground">
            {line}
          </span>
        )}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-2">
        <span className="text-[17px] font-semibold md:text-[18px]">
          {formatServicePrice(s)}
        </span>
        <span className="text-[16px] font-semibold underline underline-offset-4 group-hover:decoration-2">
          {s.isBookableOnline ? "Book" : "Ask us"}
        </span>
      </span>
    </Link>
  );
}

const ROWS = "grid gap-x-14 md:grid-cols-2";

/** The most rows on the homepage; the rest are on /services. */
const ON_HOME = 6;

/**
 * The homepage's services: one from each category in turn, two across, with
 * when each is next free.
 */
export function ServiceRows({
  services,
  categories,
  limit,
  ...clock
}: {
  services: StorefrontService[];
  categories: StorefrontServiceCategory[];
  /** Services per category; all of them when unset. */
  limit?: number;
} & Clock) {
  return (
    <div className={ROWS}>
      {oneOfEach(services, categories, limit)
        .slice(0, ON_HOME)
        .map((s) => (
          <ServiceRow key={s.id} service={s} clock={clock} />
        ))}
    </div>
  );
}

/**
 * Asiko's services and prices: a row per service, two across, under its
 * category. Buttons along the top narrow it to one category.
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
          className="-mx-5 mb-2 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden"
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
                className={`min-h-11 shrink-0 cursor-pointer rounded-lg px-4.5 text-[16px] font-medium ${
                  on
                    ? "bg-foreground text-background"
                    : "bg-secondary text-secondary-foreground hover:bg-accent"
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
            <h3 className="mt-10 mb-4 text-[22px] font-semibold tracking-[-0.01em]">
              {group.name}
            </h3>
          ) : null}
          <div className={ROWS}>
            {group.items.map((s) => (
              <ServiceRow key={s.id} service={s} withId={withId} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
