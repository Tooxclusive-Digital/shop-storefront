import type { PoliciesSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { SECTION, SectionHeading, WRAP } from "./section-heading";

/** Deposits, changes and lateness in brief, linking to the full terms. */
export default function PoliciesSection({
  config,
}: {
  config: PoliciesSectionV1;
}) {
  const items = (config.items ?? []).filter((i) => i.title || i.text);
  if (config.enabled === false || !items.length) return null;

  return (
    <section className={SECTION}>
      <div className={WRAP}>
        <SectionHeading
          title={config.title || "Before you come"}
          linkLabel={config.linkLabel ?? "Booking terms"}
          linkHref={config.linkHref ?? "/pages/booking-tos"}
        />
        <div className="grid gap-7 md:grid-cols-3 md:gap-12">
          {items.map((item) => (
            <div key={item.title}>
              <h3 className="mb-2.5 font-heading text-2xl md:text-[30px]">
                {item.title}
              </h3>
              <p className="text-base leading-relaxed text-muted-foreground">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
