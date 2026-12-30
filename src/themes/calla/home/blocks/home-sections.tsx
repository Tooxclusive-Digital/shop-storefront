import { partOf } from "@/features/edit-mode/part";
import type { HomeSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { HomeSections as ModaveHomeSections } from "@/themes/modave/home/blocks/home-sections";
import IntroSection from "./intro-section";
import ServicesMenuSection from "./services-menu-section";
import GetTheLookSection from "./get-the-look-section";
import TeamSection from "./team-section";
import WorkGallerySection from "./work-gallery-section";
import VisitSection from "./visit-section";
import PoliciesSection from "./policies-section";
import TestimonialsSection from "./testimonials-section";
import { ShopSection } from "../../shop/shop-section";

// Suku renders the booking and shop sections itself and hands every other
// type to modave's dispatcher one at a time, so the merchant's section
// order holds across both.
export function HomeSections({ sections }: { sections?: HomeSectionV1[] }) {
  if (!sections?.length) return null;

  return (
    <div>
      {sections.map(
        partOf((section, idx) => {
          const key = `${section.type}-${idx}`;
          switch (section.type) {
            case "intro":
              return <IntroSection key={key} config={section} />;
            case "servicesMenu":
              return <ServicesMenuSection key={key} config={section} />;
            case "getTheLook":
              return <GetTheLookSection key={key} config={section} />;
            case "team":
              return <TeamSection key={key} config={section} />;
            case "workGallery":
              return <WorkGallerySection key={key} config={section} />;
            case "visit":
              return <VisitSection key={key} config={section} />;
            case "policies":
              return <PoliciesSection key={key} config={section} />;
            case "testimonials":
              return <TestimonialsSection key={key} config={section} />;
            case "latestProducts":
            case "bestSellersProducts":
            case "onSaleProducts":
              return <ShopSection key={key} config={section} />;
            default:
              return <ModaveHomeSections key={key} sections={[section]} />;
          }
        }),
      )}
    </div>
  );
}
