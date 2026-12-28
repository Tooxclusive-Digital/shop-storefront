import type { TeamSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import { TeamGrid } from "@/themes/calla/team/team-grid";
import { SECTION, SectionHeading, WRAP } from "./section-heading";

/**
 * The people who do the work, on the shop's dark colour. A one-person
 * business has nobody to choose between, so the section hides itself.
 */
export default async function TeamSection({
  config,
}: {
  config: TeamSectionV1;
}) {
  if (config.enabled === false) return null;

  const profile = await getBookingProfile();
  const team = profile?.team ?? [];
  if (team.length < 2) return null;

  return (
    <section
      id="team"
      className={`${SECTION} bg-secondary text-secondary-foreground`}
    >
      <div className={WRAP}>
        <SectionHeading title={config.title || "Who would you like?"} />
        <TeamGrid team={team} />
      </div>
    </section>
  );
}
