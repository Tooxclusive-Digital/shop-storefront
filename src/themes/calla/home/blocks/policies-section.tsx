import Link from "next/link";
import type { PoliciesSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { LINK, WRAP } from "../../ui";

/** Deposits, changes and lateness in brief, linking to the full terms. */
export default function PoliciesSection({
  config,
}: {
  config: PoliciesSectionV1;
}) {
  const items = (config.items ?? []).filter((i) => i.title || i.text);
  if (config.enabled === false || !items.length) return null;

  return (
    <section className="bg-muted py-14 md:py-16 [.bg-muted+&]:pt-0">
      <div className={WRAP}>
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 className="font-heading text-[26px] md:text-[32px]">
            {config.title || "Before you come"}
          </h2>
          <Link
            href={config.linkHref || "/pages/booking-tos"}
            className={`${LINK} text-[16px]`}
          >
            {config.linkLabel || "Booking terms"}
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3 md:gap-10">
          {items.map((item) => (
            <div key={item.title}>
              <h3 className="text-[17px] font-semibold">{item.title}</h3>
              <p className="mt-1.5 text-[16px] leading-normal">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
