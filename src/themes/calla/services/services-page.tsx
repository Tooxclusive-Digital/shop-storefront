import type {
  StorefrontService,
  StorefrontServiceCategory,
} from "@/features/Services/types/services";
import { ServicesMenu } from "./services-menu";

/**
 * Calla's /services: every service on the printed menu. The page's own
 * title is the h1 unless a configured hero above it already has one.
 */
export function CallaServicesPage({
  services,
  categories,
  hasHero,
}: {
  services: StorefrontService[];
  categories: StorefrontServiceCategory[];
  hasHero: boolean;
}) {
  const Title = hasHero ? "h2" : "h1";

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 md:px-10 md:py-20">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-12">
        <Title className="font-heading text-[44px] leading-none md:text-[64px]">
          The menu
        </Title>
      </div>
      {services.some((s) => s.isActive) ? (
        <ServicesMenu services={services} categories={categories} />
      ) : (
        <p className="text-lg text-muted-foreground">
          Services will appear here soon.
        </p>
      )}
    </section>
  );
}
