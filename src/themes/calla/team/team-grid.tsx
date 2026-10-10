import Image from "next/image";
import Link from "next/link";
import type { StorefrontTeamMember } from "@/features/Services/types/booking-profile";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

/**
 * The team as portraits, each with a link to book them: the services
 * they do, with them already chosen. Shared by the homepage section and
 * /team.
 */
export function TeamGrid({ team }: { team: StorefrontTeamMember[] }) {
  return (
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
            {member.serviceIds.length ? (
              <Link
                href={`/services?with=${member.id}`}
                className="mt-3 inline-block text-[15px] font-medium underline underline-offset-[5px]"
              >
                Book with {first}
              </Link>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
