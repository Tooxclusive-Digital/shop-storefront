import Image from "next/image";
import { cn } from "@/lib/utils";
import type { HomeStoresSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { bedVars, h2, h3, textLink } from "./styles";

export function HomeStoresSection({ config }: { config: HomeStoresSectionV1 }) {
  return (
    <section
      id="stores"
      style={bedVars}
      className="scroll-mt-14 bg-(--sand) px-(--pad) py-[clamp(48px,4.9vw,80px)] leading-[1.6] text-foreground"
    >
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-[clamp(32px,5vw,80px)]">
        <div className="relative h-50 overflow-hidden rounded-[3px] md:h-90 lg:h-[clamp(280px,28.5vw,460px)]">
          <Image
            src={config.image.src}
            alt={config.image.alt ?? ""}
            fill
            sizes="(min-width: 1024px) 52vw, 100vw"
            className="object-cover object-[50%_40%]"
          />
        </div>
        <div>
          <h2 className={h2}>{config.title}</h2>
          {config.text ? (
            <p className="mt-4 max-w-135 text-[17px]">{config.text}</p>
          ) : null}
          <ul className="mt-6 flex flex-wrap gap-x-[clamp(18px,3.3vw,48px)] gap-y-6">
            {config.stores.map((store) => (
              <li
                key={store.name}
                className="flex-[1_1_150px] md:flex-[1_1_210px]"
              >
                <h3 className={h3}>{store.name}</h3>
                <p className="mt-2">
                  {store.mapsHref ? (
                    <a
                      href={store.mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-offset-[3px] hover:underline"
                    >
                      {store.address}
                    </a>
                  ) : (
                    store.address
                  )}
                </p>
                {store.phone ? (
                  <a
                    href={`tel:${store.phone.replace(/[^\d+]/g, "")}`}
                    className={cn(textLink, "whitespace-nowrap")}
                  >
                    {store.phone}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
          {config.hours ? <p className="mt-5">{config.hours}</p> : null}
        </div>
      </div>
    </section>
  );
}
