import Image from "next/image";
import Link from "next/link";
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
    <section className="w-full bg-background py-14 md:py-20">
      <div className="mx-auto w-[95%] max-w-7xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            {config.eyebrow ? (
              <p className="text-xs font-semibold tracking-widest text-primary uppercase mb-2">
                {config.eyebrow}
              </p>
            ) : null}
            {config.title ? (
              <h2 className="font-heading text-2xl md:text-3xl font-semibold text-foreground">
                {config.title}
              </h2>
            ) : null}
          </div>

          {config.ctaHref ? (
            <Link
              href={config.ctaHref}
              className="text-sm font-semibold text-primary hover:underline"
            >
              {config.ctaLabel ?? "View All"}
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
              </div>

              <div className="mt-4">
                {item.category ? (
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                    {item.category}
                  </span>
                ) : null}
                {item.date ? (
                  <span className="ml-2 text-xs text-muted-foreground">
                    {item.date}
                  </span>
                ) : null}

                <h3 className="mt-3 font-heading text-lg font-semibold text-foreground">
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
