import Image from "next/image";
import Link from "next/link";
import type { ColorSwatchSectionV1 } from "@/config/types/pages/Home/home-sections.types";

export function ColorSwatchSection({
  config,
}: {
  config: ColorSwatchSectionV1;
}) {
  if (config.enabled === false) return null;

  const columns = config.layout?.columns ?? 6;
  const gridColsClass =
    columns === 2
      ? "grid-cols-2"
      : columns === 3
        ? "grid-cols-2 md:grid-cols-3"
        : "grid-cols-2 md:grid-cols-3 lg:grid-cols-6";

  return (
    <section className="w-full bg-background py-14 md:py-20">
      <div className="mx-auto w-[95%] max-w-[88rem]">
        <div className="mx-auto mb-10 max-w-xl text-center md:mb-14">
          {config.eyebrow ? (
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
              {config.eyebrow}
            </p>
          ) : null}
          {config.title ? (
            <h2 className="font-heading text-2xl font-semibold text-foreground md:text-5xl">
              {config.title}
            </h2>
          ) : null}
          {config.subtitle ? (
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
              {config.subtitle}
            </p>
          ) : null}
        </div>

        <div className={`grid gap-4 md:gap-6 ${gridColsClass}`}>
          {config.items.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group block text-center"
            >
              {/* Without a photograph the tile is the colour itself —
                  cleaner than pairing a real colour with a stock image
                  that only approximates it. A subtle border keeps pale
                  shades (White, Ecru) visible against the page. */}
              <div
                className="relative aspect-square overflow-hidden rounded-xl border border-border/60 transition-transform duration-500 group-hover:scale-[1.03]"
                style={item.image ? undefined : { backgroundColor: item.hex }}
              >
                {item.image ? (
                  <>
                    <Image
                      src={item.image.src}
                      alt={item.image.alt ?? item.name}
                      fill
                      sizes="(min-width: 1024px) 16vw, (min-width: 768px) 33vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      className="absolute bottom-3 right-3 h-6 w-6 rounded-full border-2 border-white shadow"
                      style={{ backgroundColor: item.hex }}
                    />
                  </>
                ) : null}
              </div>
              <p className="mt-3 text-sm font-medium text-foreground">
                {item.name}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
