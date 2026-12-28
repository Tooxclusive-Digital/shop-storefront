import type { TestimonialsSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { SampleTag } from "@/features/preview/sample-tag";
import { SECTION, WRAP } from "../../ui";

/** What clients said, three across, in the heading face. */
export default function TestimonialsSection({
  config,
}: {
  config: TestimonialsSectionV1;
}) {
  const items = (config.items ?? []).filter((t) => t.quote?.trim());
  if (config.enabled === false || !items.length) return null;

  return (
    <section
      className={`${SECTION} bg-muted`}
      aria-label={config.title || "Reviews"}
    >
      <div
        className={`${WRAP} grid gap-10 md:gap-x-10 md:gap-y-14 ${
          items.length === 1
            ? "max-w-4xl! text-center"
            : items.length === 2 || items.length === 4
              ? "md:grid-cols-2"
              : "md:grid-cols-3"
        }`}
      >
        {items.map((t, i) => (
          <figure key={`${t.name}:${i}`}>
            <blockquote className="font-heading text-[23px] leading-[1.3] text-pretty md:text-[26px]">
              {t.quote.trim()}
              <SampleTag of={config} inline />
            </blockquote>
            <figcaption className="mt-4 text-[16px] text-muted-foreground">
              {[t.name, t.role].filter(Boolean).join(", ")}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
