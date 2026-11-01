import Image from "next/image";
import Link from "next/link";
import { Button } from "@/shared/ui/button";
import type {
  LsahomeAboutPageConfigV1,
  LsahomeAboutSectionV1,
} from "@/config/types/pages/About/lsahome-about.types";
import { BlogTeaserSection } from "../home/blocks/blog-teaser/blog-teaser";
import { AboutNewsletter } from "./about-newsletter";

/**
 * lsahome's About page, in the order and layout of the store's Shopify
 * About page. The words and photos come from pages.about (see
 * LsahomeAboutPageConfigV1); a section that's missing or switched off is
 * skipped.
 */
export function LsahomeAboutPage({
  about,
}: {
  about: LsahomeAboutPageConfigV1;
}) {
  return (
    <div className="w-full">
      {about.sections
        .filter((s) => s.enabled !== false)
        .map((section, i) => (
          <AboutSection key={`${section.type}-${i}`} section={section} />
        ))}
    </div>
  );
}

// One block of the page; an unknown type renders nothing.
function AboutSection({ section }: { section: LsahomeAboutSectionV1 }) {
  switch (section.type) {
    case "image":
      return (
        <section className="relative h-[55svh] w-full md:h-[80svh]">
          <Image
            src={section.image.src}
            alt={section.image.alt ?? ""}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </section>
      );

    case "intro":
      return (
        <section className="mx-auto w-[95%] max-w-3xl py-12 text-center md:py-16">
          <p className="text-base leading-relaxed text-foreground md:text-lg">
            <strong className="font-semibold">{section.lead}</strong>
            {section.text ? ` ${section.text}` : null}
          </p>
        </section>
      );

    case "story": {
      const imageFirst = section.imagePosition === "left";
      return (
        <section className="mx-auto w-[95%] max-w-[88rem] py-12 md:py-16">
          <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
            <div
              className={`relative aspect-[4/3] w-full overflow-hidden rounded-sm ${
                imageFirst ? "" : "md:order-2"
              }`}
            >
              <Image
                src={section.image.src}
                alt={section.image.alt ?? ""}
                fill
                sizes="(min-width: 768px) 50vw, 95vw"
                className="object-cover"
              />
            </div>

            <div className="max-w-xl">
              {section.eyebrow ? (
                <p className="mb-3 text-xs font-semibold tracking-widest text-primary uppercase">
                  {section.eyebrow}
                </p>
              ) : null}
              <h2 className="font-heading text-3xl font-semibold text-primary md:text-5xl">
                {section.title}
              </h2>
              <div className="mt-6 space-y-4 text-base leading-relaxed text-foreground/80">
                {section.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {section.signature ? (
                <p className="mt-6 font-semibold text-primary">
                  {section.signature}
                </p>
              ) : null}
              {section.cta ? (
                <div className="mt-8">
                  <Link href={section.cta.href}>
                    <Button
                      variant="lsahome"
                      className="!px-8 uppercase tracking-wide"
                    >
                      {section.cta.label}
                    </Button>
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      );
    }

    case "banner":
      return (
        <section className="relative flex min-h-[55svh] w-full items-center overflow-hidden md:min-h-[70svh]">
          <Image
            src={section.image.src}
            alt={section.image.alt ?? ""}
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 mx-auto w-[95%] max-w-[88rem] py-16">
            <div className="max-w-xl text-white">
              <h2 className="font-heading text-3xl font-semibold md:text-5xl">
                {section.title}
              </h2>
              <p className="mt-6 text-base leading-relaxed text-white/90">
                {section.text}
              </p>
            </div>
          </div>
        </section>
      );

    case "newsletter":
      return <AboutNewsletter section={section} />;

    case "latestPosts":
      return (
        <BlogTeaserSection
          config={{
            type: "blogTeaserSection",
            title: section.title,
            ctaLabel: section.ctaLabel,
            ctaHref: section.ctaHref,
            items: [],
            layout: { columns: section.columns ?? 3 },
          }}
        />
      );

    default:
      return null;
  }
}
