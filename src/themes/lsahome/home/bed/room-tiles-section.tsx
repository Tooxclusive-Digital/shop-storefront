import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { RoomTilesSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { bedVars, h2, h3 } from "./styles";

export function RoomTilesSection({
  config,
  counts,
}: {
  config: RoomTilesSectionV1;
  /** How many products each collection holds, by slug. */
  counts: Record<string, number>;
}) {
  return (
    <section
      style={bedVars}
      className="bg-background px-(--pad) pb-[clamp(48px,4.9vw,80px)] leading-[1.6] text-foreground"
    >
      <h2 className={cn(h2, "mb-[clamp(24px,2.4vw,38px)]")}>{config.title}</h2>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-[1.25fr_1fr_1fr] md:gap-5.5">
        {config.tiles.map((tile, i) => {
          const large = i === 0;
          const count = tile.collection ? counts[tile.collection] : undefined;
          return (
            <Link
              key={tile.href}
              href={tile.href}
              className={cn(
                "group flex flex-col",
                large && "max-md:col-span-full md:row-span-2",
              )}
            >
              <span
                className={cn(
                  "relative block overflow-hidden rounded-[3px]",
                  large
                    ? "h-56.5 md:h-auto md:flex-1"
                    : "aspect-6/5 md:aspect-3/2",
                )}
              >
                <Image
                  src={tile.image.src}
                  alt={tile.image.alt ?? ""}
                  fill
                  sizes={
                    large
                      ? "(min-width: 768px) 38vw, 100vw"
                      : "(min-width: 768px) 30vw, 50vw"
                  }
                  className={cn(
                    "transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none",
                    tile.contain ? "object-contain" : "object-cover",
                  )}
                />
              </span>
              <span className="mt-3 flex items-baseline justify-between gap-3 md:h-9">
                <span
                  className={cn(
                    h3,
                    "decoration-1 underline-offset-[5px] group-hover:underline",
                    !large &&
                      "text-[22px] leading-[1.08] md:text-[clamp(22px,2vw,30px)]",
                  )}
                >
                  {tile.name}
                </span>
                {count ? (
                  <span aria-label={`${count} products`}>{count}</span>
                ) : null}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
