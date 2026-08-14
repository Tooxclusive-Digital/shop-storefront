import Image from "next/image";
import Link from "next/link";
import type { FabricBrowserSectionV1 } from "@/config/types/pages/Home/home-sections.types";

export function FabricBrowserSection({
  config,
}: {
  config: FabricBrowserSectionV1;
}) {
  if (config.enabled === false) return null;

  const columns = config.layout?.columns ?? 4;
  const gridColsClass =
    columns === 2
      ? "grid-cols-2"
      : columns === 3
        ? "grid-cols-2 md:grid-cols-3"
        : "grid-cols-2 md:grid-cols-4";

  return (
    <section className="w-full bg-background py-14 md:py-20">
      <div className="mx-auto w-[95%] max-w-[88rem]">
        <div className="mb-10">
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
          {config.subtitle ? (
            <p className="mt-3 text-sm md:text-base text-muted-foreground">
              {config.subtitle}
            </p>
          ) : null}
        </div>

        <div className={`grid gap-4 md:gap-6 ${gridColsClass}`}>
          {config.items.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group block overflow-hidden rounded-xl border bg-muted"
            >
              <div className="relative aspect-square overflow-hidden">
                <Image
                  src={item.image.src}
                  alt={item.image.alt ?? item.name}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-foreground">
                  {item.feel}
                </span>
              </div>

              <div className="p-4">
                <p className="font-semibold text-foreground">{item.name}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {item.description}
                </p>
                <span className="mt-3 inline-block text-xs font-semibold text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  Explore →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
