import type { HeroConfigV1 } from "@/config/types/pages/Hero/hero.types";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import {
  listServiceCategories,
  listServices,
} from "@/features/Services/actions/services";
import { formatServicePrice } from "@/features/Services/ui/service-card";
import { heroSlides, isBookingHero } from "@/themes/booking/photos";
import { Hero as ModaveHero } from "@/themes/modave/home/blocks/hero/hero";
import { groupServices } from "../../services/services-menu";
import { BookingBar } from "./booking-bar";
import { HeroSlides } from "./hero-slides";

/**
 * Suku's hero: the shop's colour edge to edge with a photo melting into it,
 * the words large on top, and a bar along the foot to start a booking. The
 * bar does the button's job, so a button that only leads to the services
 * gives the bar its words; one that leads elsewhere stays.
 */
export async function Hero({ hero }: { hero?: HeroConfigV1 }) {
  if (!hero || hero.enabled === false) return null;
  if (!isBookingHero(hero)) return <ModaveHero hero={hero} />;

  const [services, categories, profile] = await Promise.all([
    listServices(),
    listServiceCategories(),
    getBookingProfile(),
  ]);
  const groups = groupServices(
    services.filter((s) => s.isBookableOnline),
    categories,
  ).map((g) => ({
    name: g.name,
    services: g.items.map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      price: formatServicePrice(s),
    })),
  }));

  const autoplay = hero.variant === "V3" ? hero.autoplay : undefined;
  const cta =
    hero.variant === "V2" || hero.variant === "V3"
      ? hero.content?.cta
      : undefined;

  return (
    <HeroSlides
      slides={heroSlides(hero)}
      size={
        hero.layout && "headingSize" in hero.layout
          ? hero.layout.headingSize
          : undefined
      }
      autoplay={autoplay?.enabled !== false}
      intervalMs={autoplay?.intervalMs}
      hasBar={groups.length > 0}
    >
      {groups.length ? (
        <BookingBar
          groups={groups}
          team={(profile?.team ?? []).map((m) => ({
            id: m.id,
            name: m.name,
            serviceIds: m.serviceIds,
          }))}
          label={
            cta?.href === "/services" && cta.label
              ? cta.label
              : "See free times"
          }
        />
      ) : null}
    </HeroSlides>
  );
}
