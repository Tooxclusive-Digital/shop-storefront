import Image from "next/image";
import Link from "next/link";
import type { WorkGallerySectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { realPhotos } from "@/themes/booking/photos";

/**
 * Suku's /gallery: every photo from the homepage's "Our work" section,
 * three across, square. The homepage shows the first five.
 */
export function CallaWorkPage({
  section,
}: {
  section: WorkGallerySectionV1 | undefined;
}) {
  const items = realPhotos(section?.items);
  const title = section?.title || "Our work";
  const link =
    section?.linkLabel && section?.linkHref
      ? { label: section.linkLabel, href: section.linkHref }
      : null;

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-14 md:px-10 md:py-20">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-12">
        <h1 className="font-heading text-[38px] leading-[1.05] md:text-[52px]">
          {title}
        </h1>
        {link ? (
          <Link
            href={link.href}
            target={link.href.startsWith("http") ? "_blank" : undefined}
            rel={link.href.startsWith("http") ? "noreferrer" : undefined}
            className="text-[15px] font-medium underline underline-offset-[5px]"
          >
            {link.label}
          </Link>
        ) : null}
      </div>

      {items.length ? (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4">
          {items.map((item, i) => (
            <div
              key={`${item.src}:${i}`}
              className="relative aspect-square overflow-hidden bg-muted"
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
