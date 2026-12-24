import type { ProductFaqSectionV1 } from "@/config/types/pages/Product/product-sections.types";
import { cn } from "@/lib/utils";
import { Answer, band, heading } from "./parts";

/** The shop's own questions, answered when they're opened. */
export function Questions({
  title,
  items,
  className,
}: {
  title?: string;
  items: ProductFaqSectionV1["items"];
  className?: string;
}) {
  if (!items.length) return null;
  return (
    <section
      className={cn(
        band,
        "grid gap-[clamp(24px,6vw,96px)] md:grid-cols-[minmax(0,.72fr)_minmax(0,1.5fr)]",
        className,
      )}
    >
      <h2 className={heading}>{title || "Frequently asked questions"}</h2>
      <div className="border-b border-foreground/15">
        {items.map((item) => (
          <Answer key={item.question} title={item.question}>
            {item.answer}
          </Answer>
        ))}
      </div>
    </section>
  );
}
