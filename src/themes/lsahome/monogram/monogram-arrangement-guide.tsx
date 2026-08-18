import Image from "next/image";
import type { MonogramPageConfigV1 } from "@/config/types/pages/Monogram/monogram-page.types";
import { SectionReveal } from "@/shared/animations/section-reveal";

type Arrangement = NonNullable<MonogramPageConfigV1["arrangement"]>;

/**
 * "Which initial goes where" — the reference part of the guide.
 *
 * Ordering initials is the thing customers get wrong most often (a three-letter
 * monogram is conventionally first / LAST / middle, not first / middle / last),
 * and getting it wrong on a personalised, non-returnable item is expensive. So
 * each case spells out every position explicitly rather than assuming the
 * convention is known.
 *
 * Grouped by name shape because that is how a customer arrives: they know they
 * have a hyphenated surname, not which monogram style number covers it.
 */
export function MonogramArrangementGuide({
  arrangement,
}: {
  arrangement: Arrangement;
}) {
  const groups = arrangement.groups ?? [];
  if (!groups.length) return null;

  return (
    <div className="mt-10 space-y-12 md:mt-14 md:space-y-16">
      {groups.map((group, gi) => (
        <SectionReveal key={group.id} delay={Math.min(gi * 0.05, 0.2)}>
          <div className="border-t border-border pt-6">
            <h3 className="font-heading text-xl font-semibold text-foreground md:text-2xl">
              {group.name}
            </h3>
            {group.description ? (
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">
                {group.description}
              </p>
            ) : null}

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {group.cases.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col overflow-hidden rounded-xl bg-background"
                >
                  {c.image ? (
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                      <Image
                        src={c.image.src}
                        alt={c.image.alt ?? `${c.title} monogram example`}
                        fill
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    /* No stitch-out photograph yet — render the example so the
                       card demonstrates the arrangement rather than only
                       describing it. Sample letters only. */
                    <div className="flex aspect-[16/7] w-full items-center justify-center bg-muted">
                      <span
                        aria-hidden
                        className="text-4xl leading-none text-primary"
                        style={{
                          fontFamily: '"Cormorant Garamond", Georgia, serif',
                          letterSpacing: "0.08em",
                        }}
                      >
                        {c.sample ?? "ABC".slice(0, c.positions.length)}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">
                    <h4 className="font-heading text-lg font-medium text-foreground">
                      {c.title}
                    </h4>

                    {/* Position → meaning, as a definition list: it is
                        reference data, not prose. */}
                    <dl className="mt-3 space-y-1.5">
                      {c.positions.map((pos) => (
                        <div
                          key={pos.position}
                          className="flex gap-2 text-base leading-relaxed"
                        >
                          <dt className="min-w-[4.5rem] shrink-0 font-medium text-foreground">
                            {pos.position}
                          </dt>
                          <dd className="text-muted-foreground">
                            {pos.meaning}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {c.note ? (
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {c.note}
                      </p>
                    ) : null}

                    {c.shownIn ? (
                      <p className="mt-auto pt-3 text-sm text-muted-foreground">
                        Shown in{" "}
                        <span className="text-foreground">{c.shownIn}</span>
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionReveal>
      ))}
    </div>
  );
}
