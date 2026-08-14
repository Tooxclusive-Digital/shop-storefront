import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BlogTeaserSectionV1 } from "@/config/types/pages/Home/home-sections.types";

export function BlogTeaserSection({
  config,
}: {
  config: BlogTeaserSectionV1;
}) {
  if (config.enabled === false) return null;

  const columns = config.layout?.columns ?? 3;
  const gridColsClass =
    columns === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-3";

  return (
    <section
      className="w-full py-14 md:py-20"
      style={{ backgroundColor: "oklch(0.966 0.004 56.4)" }}
    >
      <div className="mx-auto w-[95%] max-w-[88rem]">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            {config.eyebrow ? (
              <p className="text-xs font-semibold tracking-widest text-primary uppercase mb-2">
                {config.eyebrow}
              </p>
            ) : null}
            {config.title ? (
              <h2 className="font-heading text-2xl md:text-5xl font-semibold text-foreground">
                {config.title}
              </h2>
            ) : null}
          </div>

          {config.ctaHref ? (
            <Link
              href={config.ctaHref}
              className="group/cta inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              {config.ctaLabel ?? "View All"}
              <ArrowRight className="h-4 w-4 transition-transform group-hover/cta:translate-x-1" />
            </Link>
          ) : null}
        </div>

        <div className={`grid gap-6 ${gridColsClass}`}>
          {config.items.map((item) => (
            <Link key={item.id} href={item.href} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                <Image
                  src={item.image.src}
                  alt={item.image.alt ?? item.title}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {item.category ? (
                  <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground">
                    {item.category}
                  </span>
                ) : null}
              </div>

              <div className="mt-4">
                {item.date ? (
                  <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    {item.date}
                  </p>
                ) : null}

                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                  {item.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
