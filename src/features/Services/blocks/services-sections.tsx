import { ServicesPageSectionV1 } from "@/config/types/pages/Services/services-sections.types";
import AboutHeroSection from "@/features/Hero/hero-section";

// pricingCards is intentionally not rendered here anymore — the
// /services page now renders real DB-backed services via
// <ServicesCatalog> directly, not the static config tiers. The config
// type still allows a pricingCards section (existing store configs may
// still have one on file) but it's a no-op on this page now.
export function ServicesSections({
  sections,
}: {
  sections?: ServicesPageSectionV1[];
}) {
  if (!sections?.length) return null;

  return (
    <div>
      {sections.map((section, idx) => {
        switch (section.type) {
          case "Hero":
            if (section.enabled === false) return null;
            return <AboutHeroSection key={idx} config={section} />;

          default:
            return null;
        }
      })}
    </div>
  );
}
