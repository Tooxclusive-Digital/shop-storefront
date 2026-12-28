import Image from "next/image";
import type { WorkGallerySectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { realPhotos } from "@/themes/booking/photos";
import { SectionHeading, WRAP } from "../ui/section";

/** Asiko's /gallery: every photo from the homepage's work section. */
export function ClairWorkPage({
  section,
}: {
  section: WorkGallerySectionV1 | undefined;
}) {
  const items = realPhotos(section?.items);

  return (
    <section className={`${WRAP} py-10 md:py-16`}>
      <SectionHeading
        as="h1"
        title={section?.title || "Recent work"}
        linkLabel={section?.linkLabel}
        linkHref={section?.linkHref}
      />
      {items.length ? (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4">
          {items.map((item, i) => (
            <div
              key={`${item.src}:${i}`}
              className="relative aspect-4/3 overflow-hidden rounded-[14px] bg-muted"
            >
              <Image
                src={item.src}
                alt={item.alt ?? ""}
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-lg text-muted-foreground">
          Photos of our work will appear here soon.
        </p>
      )}
    </section>
  );
}
