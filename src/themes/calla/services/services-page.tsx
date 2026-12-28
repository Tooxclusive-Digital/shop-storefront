import Link from "next/link";
import type {
  StorefrontService,
  StorefrontServiceCategory,
} from "@/features/Services/types/services";
import type { StorefrontTeamMember } from "@/features/Services/types/booking-profile";
import { ServicesMenu } from "./services-menu";

/**
 * Suku's /services: every service on the printed menu, or, from "Book
 * with Amara", only the ones she does, each opening with her chosen. The
 * page's own title is the h1 unless a configured hero above it already
 * has one.
 */
export function CallaServicesPage({
  services,
  categories,
  hasHero,
  member,
}: {
  services: StorefrontService[];
  categories: StorefrontServiceCategory[];
  hasHero: boolean;
  member?: StorefrontTeamMember;
}) {
  const Title = hasHero ? "h2" : "h1";
  const first = member?.name.split(/\s+/)[0];

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-14 md:px-10 md:py-20">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-12">
        <div>
          <Title className="font-heading text-[38px] leading-[1.05] md:text-[52px]">
            {member ? `Book with ${first}` : "Services"}
          </Title>
          {member?.role ? (
            <p className="mt-3 text-[17px] text-muted-foreground">
              {member.role}
            </p>
          ) : null}
        </div>
        {member ? (
          <Link
            href="/services"
            className="text-[15px] font-medium underline underline-offset-[5px]"
          >
            See every service
          </Link>
        ) : null}
      </div>
      {services.some((s) => s.isActive) ? (
        <ServicesMenu
          services={services}
          categories={categories}
          withId={member?.id}
        />
      ) : (
        <p className="text-lg text-muted-foreground">
          Services will appear here soon.
        </p>
      )}
    </section>
  );
}
