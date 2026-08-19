"use client";

import type { GuideEntryV1 } from "@/config/types/pages/Guides/guides.types";
import { Breadcrumb } from "@/themes/lsahome/collections/breadcrumb";
import { TextReveal } from "@/shared/animations/text-reveal";
import {
  ScrollReveal,
  RevealGroup,
  RevealItem,
} from "@/shared/animations/scroll-reveal";
import { GuideSections } from "./guide-sections";

/**
 * Renders any config-driven guide. Adding a guide is a config entry —
 * no new route or component. Bespoke guides (monogram) keep their own
 * page and are never routed through here.
 */
export function GuidePageClient({ entry }: { entry: GuideEntryV1 }) {
  const sections = entry.sections ?? [];

  return (
    <div className="w-full">
      <div
        className="border-b"
        style={{ backgroundColor: "oklch(0.966 0.004 56.4)" }}
      >
        <header className="mx-auto w-[95%] max-w-3xl flex flex-col gap-3 pt-8 pb-10 md:pt-10 md:pb-12">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Guides", href: "/guides" },
              { label: entry.title },
            ]}
          />

          <RevealGroup className="flex flex-col gap-2" trigger="mount" stagger={0.08}>
            <TextReveal
              as="h1"
              trigger="mount"
              className="font-heading text-3xl md:text-4xl font-semibold text-foreground"
            >
              {entry.title}
            </TextReveal>
            <RevealItem>
              <p className="max-w-2xl text-base md:text-lg text-muted-foreground">
                {entry.summary}
              </p>
            </RevealItem>
          </RevealGroup>
        </header>
      </div>

      <div className="mx-auto w-[95%] max-w-3xl py-12 md:py-16">
        {/* Same renderer the PDP modal uses, so the two surfaces can
            never drift out of sync. */}
        <ScrollReveal>
          <GuideSections sections={sections} headingLevel="h2" />
        </ScrollReveal>
      </div>
    </div>
  );
}
