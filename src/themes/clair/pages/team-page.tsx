import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import { ClairTeamGrid } from "../team/team-grid";
import { H2, WRAP } from "../ui/section";

/** Clair's /team: everyone who takes bookings, each linking to what they do. */
export async function ClairTeamPage({ title }: { title: string }) {
  const team = (await getBookingProfile())?.team ?? [];

  return (
    <section className={`${WRAP} py-10 md:py-16`}>
      <h1 className={`${H2} mb-8`}>{title}</h1>
      {team.length ? (
        <ClairTeamGrid team={team} />
      ) : (
        <p className="text-lg text-muted-foreground">
          The team will appear here soon.
        </p>
      )}
    </section>
  );
}
