import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import { TeamGrid } from "./team-grid";

/** Suku's /team: everyone who takes bookings, each linking to what they do. */
export async function CallaTeamPage({ title }: { title: string }) {
  const profile = await getBookingProfile();
  const team = profile?.team ?? [];

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-14 md:px-10 md:py-20">
      <h1 className="mb-10 font-heading text-[44px] leading-none md:mb-12 md:text-[64px]">
        {title}
      </h1>
      {team.length ? (
        <TeamGrid team={team} />
      ) : (
        <p className="text-lg text-muted-foreground">
          The team will appear here soon.
        </p>
      )}
    </section>
  );
}
