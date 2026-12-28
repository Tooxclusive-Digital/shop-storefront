import type { IntroSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import { areaLine, todayLine } from "@/features/Services/lib/opening-hours";
import { SECTION, WRAP } from "../../ui";

// A short statement under the hero. Today's hours and the area come from
// the booking profile, so they're never a second copy that drifts.
export default async function IntroSection({
  config,
}: {
  config: IntroSectionV1;
}) {
  if (config.enabled === false || !config.text?.trim()) return null;

  const profile = await getBookingProfile();
  const facts = [
    profile ? todayLine(profile.hours, profile.timezone) : null,
    areaLine(profile?.location ?? null),
    ...(config.facts ?? []),
  ].filter((f): f is string => !!f);

  return (
    <section className={`${SECTION} pb-0! text-center`}>
      <div className={WRAP}>
        <p className="mx-auto max-w-4xl font-heading text-[26px] leading-[1.25] text-balance md:text-[36px]">
          {config.text}
        </p>
        {facts.length ? (
          <div className="mt-7 flex flex-wrap justify-center gap-x-8 gap-y-2 text-[16px] text-muted-foreground">
            {facts.map((fact) => (
              <span key={fact}>{fact}</span>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
