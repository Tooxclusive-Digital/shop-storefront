import type { StoreLocationV1 } from "@/config/types/pages/Stores/stores-page.types";
import { cn } from "@/lib/utils";
import { textLink } from "../../home/bed/styles";
import { band, heading, smallHeading } from "./parts";

/** Where to lie on one, from the Our Stores page. */
export function Stores({
  title = "Try it in store",
  stores,
  className,
}: {
  title?: string;
  stores: StoreLocationV1[];
  className?: string;
}) {
  if (!stores.length) return null;
  return (
    <section
      id="stores"
      className={cn(
        band,
        "flex flex-wrap items-start gap-x-20 gap-y-8",
        className,
      )}
    >
      <h2 className={cn(heading, "flex-[1_1_340px]")}>{title}</h2>
      {stores.map((store) => (
        <div key={store.name} className="max-w-80 flex-[1_1_240px]">
          <h3 className={smallHeading}>{store.name}</h3>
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
              className={textLink}
            >
              {store.phone}
            </a>
          ) : null}
        </div>
      ))}
    </section>
  );
}
