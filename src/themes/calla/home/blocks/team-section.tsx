import Image from "next/image";
import Link from "next/link";
import type { TeamSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import { SECTION, SectionHeading, WRAP } from "./section-heading";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

/**
 * The people who do the work, from the booking profile. A one-person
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
    <section id="team" className={SECTION}>
      <div className={WRAP}>
        <SectionHeading title={config.title || "The people"} />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-7">
          {team.map((member) => {
            const first = member.name.split(/\s+/)[0];
            return (
              <div key={member.id}>
                <div className="relative aspect-3/4 overflow-hidden bg-muted">
                  {member.avatarUrl ? (
                    <Image
                      src={member.avatarUrl}
                      alt={member.name}
                      fill
                      sizes="(min-width: 768px) 25vw, 50vw"
                      className="object-cover"
                    />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center font-heading text-5xl text-muted-foreground">
                      {initials(member.name)}
                    </span>
                  )}
                </div>
                <p className="mt-4 font-heading text-2xl md:text-[30px]">
                  {member.name}
                </p>
                {member.role ? (
                  <p className="mt-0.5 text-[15px] text-muted-foreground">
                    {member.role}
                  </p>
                ) : null}
                <Link
                  href="/services"
                  className="mt-3 inline-block text-[15px] font-medium underline underline-offset-[5px]"
                >
                  Book with {first}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
