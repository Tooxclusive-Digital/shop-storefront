import Image from "next/image";
import Link from "next/link";
import { MapPin, Clock, Phone, ArrowRight } from "lucide-react";
import type { StoresPageConfigV1 } from "@/config/types/pages/Stores/stores-page.types";
import { Button } from "@/shared/ui/button";

/**
 * lsahome's own "Our Stores" page — two known physical locations, so this
 * skips Brooklinen-style region grouping + jump links (only relevant past
 * ~4+ locations) and renders both cards directly. Card style matches the
 * homepage's category-browser "detail" variant (rounded-xl, bg-background
 * body, font-heading titles) rather than introducing a new card shape.
 */
export function StoresPageClient({ stores }: { stores?: StoresPageConfigV1 }) {
  const header = stores?.header;
  const locations = stores?.locations ?? [];
  const whyShopInStore = stores?.whyShopInStore;

  return (
    <div>
      <section className="w-full bg-background py-14 md:py-20">
        <div className="mx-auto w-[95%] max-w-[88rem]">
          <div className="max-w-2xl">
            {header?.eyebrow ? (
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                {header.eyebrow}
              </p>
            ) : null}
            <h1 className="font-heading text-3xl font-semibold text-foreground md:text-5xl">
              {header?.heading ?? "Our Stores"}
            </h1>
            {header?.description ? (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
                {header.description}
              </p>
            ) : null}
            {header?.cta ? (
              <p className="mt-4 text-sm font-semibold text-foreground md:text-base">
                {header.cta}
              </p>
            ) : null}
          </div>

          {locations.length ? (
            <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-2">
              {locations.map((store) => (
                <div
                  key={store.id}
                  className="overflow-hidden rounded-xl bg-muted"
                >
                  <Link
                    href={store.mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block aspect-[4/3] w-full overflow-hidden"
                  >
                    <Image
                      src={store.image.src}
                      alt={store.image.alt ?? store.name}
                      fill
                      sizes="(min-width: 768px) 46vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>

                  <div className="bg-background p-5 md:p-6">
                    <h2 className="font-heading text-xl font-medium text-foreground md:text-2xl">
                      {store.name}
                    </h2>

                    <div className="mt-4 space-y-3 text-sm">
                      <div className="flex gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <p>
                          <span className="font-semibold text-foreground">
                            Address:{" "}
                          </span>
                          <Link
                            href={store.mapsHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted-foreground hover:text-primary hover:underline"
                          >
                            {store.address}
                          </Link>
                        </p>
                      </div>

                      <div className="flex gap-2.5">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <p>
                          <span className="font-semibold text-foreground">
                            Hours:{" "}
                          </span>
                          <span className="text-muted-foreground">
                            {store.hours}
                          </span>
                        </p>
                      </div>

                      <div className="flex gap-2.5">
                        <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <p>
                          <span className="font-semibold text-foreground">
                            Contact:{" "}
                          </span>
                          <Link
                            href={`tel:${store.phone.replace(/\s+/g, "")}`}
                            className="text-muted-foreground hover:text-primary hover:underline"
                          >
                            {store.phone}
                          </Link>
                        </p>
                      </div>
                    </div>

                    <Button asChild className="mt-5 w-full md:w-auto">
                      <Link
                        href={store.mapsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Get Directions
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {whyShopInStore?.items?.length ? (
        <section className="w-full bg-muted py-14 md:py-20">
          <div className="mx-auto w-[95%] max-w-[88rem]">
            <div className="max-w-xl">
              {whyShopInStore.eyebrow ? (
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                  {whyShopInStore.eyebrow}
                </p>
              ) : null}
              <h2 className="font-heading text-2xl font-semibold text-foreground md:text-4xl">
                {whyShopInStore.heading ?? "Why Shop in Store?"}
              </h2>
            </div>

            <div className="mt-10 grid gap-8 sm:grid-cols-2 md:mt-14 lg:grid-cols-3">
              {whyShopInStore.items.map((item) => (
                <div key={item.title}>
                  <h3 className="font-heading text-base font-semibold text-foreground md:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
