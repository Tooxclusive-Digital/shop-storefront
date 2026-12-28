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
    <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 md:grid-cols-4 md:gap-x-6">
      {team.map((member) => {
        const first = member.name.split(/\s+/)[0];
        return (
          <div key={member.id}>
            <div className="relative aspect-4/5 overflow-hidden bg-muted">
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
            <p className="mt-4 font-heading text-[21px] leading-tight md:text-[24px]">
              {member.name}
            </p>
            {member.role ? (
              <p className="mt-0.5 text-[16px] opacity-80">{member.role}</p>
            ) : null}
            {member.serviceIds.length ? (
              <Link
                href={`/services?with=${member.id}`}
                className="inline-flex min-h-11 items-center text-[16px] font-semibold underline underline-offset-[5px]"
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
