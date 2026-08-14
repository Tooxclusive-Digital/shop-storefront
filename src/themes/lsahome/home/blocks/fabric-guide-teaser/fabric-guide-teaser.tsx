import Image from "next/image";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import type { FabricGuideTeaserSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { Button } from "@/shared/ui/button";

export function FabricGuideTeaserSection({
  config,
}: {
  config: FabricGuideTeaserSectionV1;
}) {
  if (config.enabled === false) return null;

  const imageRight = config.layout?.imagePosition === "right";
  const backgroundClass =
    config.layout?.backgroundClassName ?? "bg-primary text-primary-foreground";
  // A dark/primary-filled background needs the inverted (white-bg) CTA to
  // stay visible; a light/photo surface can use the solid primary fill.
  // Derived from the resolved background class itself, not just whether
  // the config happened to set one explicitly — the default value is
  // itself a dark fill, and a caller can also explicitly set a dark
  // backgroundClassName.
  const ctaVariant = backgroundClass.includes("bg-primary")
    ? "lsahomeInverted"
    : "lsahome";

  return (
    <section className={`w-full ${backgroundClass}`}>
      <div className="mx-auto w-[95%] max-w-[88rem]">
        <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-10 py-14 md:py-20">
          <div className={imageRight ? "md:order-2" : "md:order-1"}>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
              <Image
                src={config.image.src}
                alt={config.image.alt ?? "Fabric guide"}
                fill
                sizes="(min-width: 768px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className={imageRight ? "md:order-1" : "md:order-2"}>
            {config.content.eyebrow ? (
              <p className="text-xs font-semibold tracking-widest uppercase mb-3 opacity-80">
                {config.content.eyebrow}
              </p>
            ) : null}

            <h2 className="font-heading text-3xl md:text-4xl font-semibold">
              {config.content.title}
            </h2>

            {config.content.paragraph ? (
              <p className="mt-4 text-sm md:text-base opacity-90">
                {config.content.paragraph}
              </p>
            ) : null}

            {config.content.checklist?.length ? (
              <ul className="mt-6 space-y-3">
                {config.content.checklist.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" />
                    <span className="text-sm md:text-base">{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {config.content.cta ? (
              <div className="mt-8">
                <Link href={config.content.cta.href}>
                  <Button
                    variant={ctaVariant}
                    className="group/cta gap-2 !px-8 uppercase tracking-wide"
                  >
                    {config.content.cta.label}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover/cta:translate-x-1" />
                  </Button>
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
