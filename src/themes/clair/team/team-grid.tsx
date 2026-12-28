import Image from "next/image";
import Link from "next/link";
import type {
  StorefrontOpeningHours,
  StorefrontTeamMember,
} from "@/features/Services/types/booking-profile";
import { TEXT_LINK } from "../ui/section";
import { BookPerson } from "./book-person";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

/**
 * The team as square portraits, each with a link to book them: the
 * services they do, with them already chosen. The homepage section and
 * /team both use it.
 */
export function ClairTeamGrid({
  team,
  slugs,
  hours = [],
  timezone = null,
}: {
  team: StorefrontTeamMember[];
  /** Each service's slug by id: with it, the link says when they're free. */
  slugs?: Record<string, string>;
  hours?: StorefrontOpeningHours[];
  timezone?: string | null;
}) {
  return (
    <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-4 md:gap-x-6">
      {team.map((member) => {
        const first = member.name.split(/\s+/)[0];
        return (
          <div key={member.id}>
            <div className="relative aspect-square overflow-hidden rounded-[14px] bg-muted">
              {member.avatarUrl ? (
                <Image
                  src={member.avatarUrl}
                  alt={member.name}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-3xl font-semibold text-muted-foreground">
                  {initials(member.name)}
                </span>
              )}
            </div>
            <p className="mt-4 text-lg font-semibold">{member.name}</p>
            {member.role ? (
              <p className="mt-0.5 text-[16px] text-muted-foreground">
                {member.role}
              </p>
            ) : null}
            {member.serviceIds.length ? (
              <Link
                href={`/services?with=${member.id}`}
                className={`${TEXT_LINK} mt-3 inline-block`}
              >
                <BookPerson
                  first={first}
                  personId={member.id}
                  slug={member.serviceIds
                    .map((id) => slugs?.[id])
                    .find(Boolean)}
                  hours={hours}
                  timezone={timezone}
                />
              </Link>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
