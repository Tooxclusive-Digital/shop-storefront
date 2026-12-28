import Image from "next/image";
import Link from "next/link";
import type { StorefrontService } from "@/features/Services/types/services";
import { formatServicePrice } from "@/features/Services/ui/service-card";
import { formatDuration } from "@/features/Services/lib/format-duration";
import { GRID_4 } from "../ui";
import { SampleTag } from "@/features/preview/sample-tag";

/** Services as tall photos, each with its price, its time and Book. */
export function ServiceCards({ services }: { services: StorefrontService[] }) {
  return (
    <div className={GRID_4}>
      {services.map((s) => (
        <Link
          key={s.id}
          href={`/services/${s.slug}`}
          className="group flex flex-col"
        >
          <span className="relative block aspect-4/5 overflow-hidden bg-muted">
            <Image
              src={s.imageUrl!}
              alt=""
              fill
              sizes="(min-width: 768px) 25vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
            />
            <SampleTag of={s} />
          </span>
          <span className="mt-3.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <span className="font-heading text-[21px] leading-[1.15] md:text-[25px]">
              {s.name}
            </span>
            <span className="text-[17px] font-semibold">
              {formatServicePrice(s)}
            </span>
          </span>
          <span className="mt-2 flex items-center justify-between gap-3 text-[16px]">
            <span className="text-muted-foreground">
              {formatDuration(s.durationMinutes)}
            </span>
            <span className="font-semibold text-primary group-hover:underline group-hover:underline-offset-4">
              {s.isBookableOnline ? "Book" : "Ask us"}
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
