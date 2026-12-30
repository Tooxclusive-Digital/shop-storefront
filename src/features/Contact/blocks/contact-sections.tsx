"use client";

import { partOf } from "@/features/edit-mode/part";
import type { ContactPageSectionV1 } from "@/config/types/pages/Contact/contact-sections.types";

import HeroSection from "../../Hero/hero-section";
import { ContactSection } from "./contact-form/contact-full/contact-full";

export function ContactSections({
  sections,
}: {
  sections?: ContactPageSectionV1[];
}) {
  if (!sections?.length) return null;

  return (
    <div className="space-y-10">
      {sections.map(
        partOf((section, idx) => {
          if (section.enabled === false) return null;

          switch (section.type) {
            case "Hero":
              return <HeroSection key={idx} config={section} />;

            case "contact":
              return <ContactSection key={idx} section={section} />;

            default:
              return null;
          }
        }),
      )}
    </div>
  );
}
