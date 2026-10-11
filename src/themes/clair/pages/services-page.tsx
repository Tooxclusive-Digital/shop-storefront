import Link from "next/link";
import type {
  StorefrontService,
  StorefrontServiceCategory,
} from "@/features/Services/types/services";
import type { StorefrontTeamMember } from "@/features/Services/types/booking-profile";
import { ClairServiceList } from "../services/service-list";
import { H2, TEXT_LINK, WRAP } from "../ui/section";

/**
 * Clair's /services: every service and price, or, from "Book with Amara",
 * only the ones she does, each opening with her chosen. The title is the
 * h1 unless a configured hero above it already has one.
 */
export function ClairServicesPage({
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
    <section className={`${WRAP} py-10 md:py-16`}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <Title className={H2}>
            {member ? `Book with ${first}` : "Services and prices"}
          </Title>
          {member?.role ? (
            <p className="mt-2 text-[17px] text-muted-foreground">
              {member.role}
            </p>
          ) : null}
        </div>
        {member ? (
          <Link href="/services" className={TEXT_LINK}>
            See every service
          </Link>
        ) : null}
      </div>
      {services.some((s) => s.isActive) ? (
        <ClairServiceList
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
