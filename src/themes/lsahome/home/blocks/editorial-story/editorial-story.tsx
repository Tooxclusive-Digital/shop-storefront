import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { EditorialStorySectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { Button } from "@/shared/ui/button";

export function EditorialStorySection({
  config,
}: {
  config: EditorialStorySectionV1;
}) {
  if (config.enabled === false) return null;

  const heightClass = config.layout?.heightClass ?? "h-[500px] md:h-[700px]";
  const overlayClass = config.overlay?.className ?? "bg-black/30";
  const align = config.layout?.align ?? "left";
  const contentAlignClass =
    align === "center" ? "items-center text-center" : "items-start text-left";
  const containerAlignClass =
    align === "center" ? "justify-center" : "justify-start";

  return (
    <section className="w-full">
      <div className={`relative w-full ${heightClass} overflow-hidden`}>
        <Image
          src={config.image.src}
          alt={config.image.alt ?? "Editorial story"}
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className={`absolute inset-0 ${overlayClass}`} />

        <div
          className={`relative z-10 h-full px-6 md:px-16 flex ${containerAlignClass}`}
        >
          <div
            className={`w-full max-w-lg flex flex-col justify-center ${contentAlignClass}`}
          >
            {config.content.eyebrow ? (
              <p className="text-xs md:text-sm font-semibold tracking-widest text-white/90 uppercase mb-4">
                {config.content.eyebrow}
              </p>
            ) : null}

            <h2 className="font-heading text-3xl md:text-5xl font-semibold text-white">
              {config.content.title}
            </h2>

            {config.content.paragraph ? (
              <p className="mt-5 text-base text-white/90">
                {config.content.paragraph}
              </p>
            ) : null}

            {config.content.cta ? (
              <div className="mt-8">
                <Link href={config.content.cta.href}>
                  <Button
                    variant="lsahomeInverted"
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
