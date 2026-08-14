import type { Product as WooProduct } from "@/features/Products/types/products";
import { Breadcrumb } from "@/themes/lsahome/collections/breadcrumb";
import { CategoryAfterContent } from "@/features/Collections/ui/category-after-content";
import { RoomHeroHotspot } from "./room-hero-hotspot";
import { RoomCuratedSection } from "./room-curated-section";
import { RoomRelatedRooms } from "./room-related-rooms";
import type { RoomPageConfig } from "./data/room-pages.types";

type ResolvedHotspot = RoomPageConfig["hero"]["hotspots"][number] & {
  product?: WooProduct;
};

type ResolvedCuratedSection = RoomPageConfig["curatedSections"][number] & {
  products: WooProduct[];
};

export function RoomPageClient({
  room,
  hotspots,
  curatedSections,
}: {
  room: RoomPageConfig;
  hotspots: ResolvedHotspot[];
  curatedSections: ResolvedCuratedSection[];
}) {
  return (
    <div className="w-full">
      <div className="mx-auto w-[95%] max-w-[88rem] pt-6">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: room.name }]} />
      </div>

      <RoomHeroHotspot hero={room.hero} hotspots={hotspots} />

      {room.stylingTip ? (
        <div className="mx-auto w-[95%] max-w-[88rem] pt-8">
          <CategoryAfterContent
            html={room.stylingTip.html}
            ui={room.stylingTip.ui}
            className="mt-0"
          />
        </div>
      ) : null}

      <div id="curated-sections">
        {curatedSections.map((section) => (
          <RoomCuratedSection key={section.id} section={section} />
        ))}
      </div>

      <RoomRelatedRooms currentSlug={room.slug} />
    </div>
  );
}
