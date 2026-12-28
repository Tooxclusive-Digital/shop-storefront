import Image from "next/image";
import type { WorkGallerySectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { realPhotos } from "@/themes/booking/photos";
import { PAGE_SECTION, SectionHeading, WRAP } from "./section-heading";

/**
 * Portfolio photos: the first one large across two rows, the next four
 * around it; every photo is on /gallery. Hidden until the merchant adds a
 * photo.
 */
export default function WorkGallerySection({
  config,
}: {
  config: WorkGallerySectionV1;
}) {
  const all = realPhotos(config.items);
  const items = all.slice(0, 5);
  if (config.enabled === false || !items.length) return null;

  // The merchant's own link (Instagram, say) wins; otherwise, with more
  // photos than fit here, one to see them all.
  const link =
    config.linkLabel && config.linkHref
      ? { label: config.linkLabel, href: config.linkHref }
      : all.length > items.length
        ? { label: "See all our work", href: "/gallery" }
        : null;

  return (
    <section id="work" className={PAGE_SECTION}>
      <div className={WRAP}>
        <SectionHeading
          title={config.title || "Our work"}
          linkLabel={link?.label}
          linkHref={link?.href}
        />
        <div className="grid auto-rows-[180px] grid-cols-2 gap-2 md:auto-rows-[290px] md:grid-cols-4 md:gap-3">
          {items.map((item, i) => (
            <div
              key={`${item.src}:${i}`}
              className={`relative overflow-hidden bg-muted ${
                i === 0 ? "col-span-2 row-span-2" : ""
              }`}
            >
              <Image
                src={item.src}
                alt={item.alt ?? ""}
                fill
                sizes={
                  i === 0
                    ? "(min-width: 768px) 50vw, 100vw"
                    : "(min-width: 768px) 25vw, 50vw"
                }
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
