import Image from "next/image";
import { Check } from "lucide-react";
import type { ConciergePageConfigV1 } from "@/config/types/pages/Concierge/concierge-page.types";
import { Button } from "@/shared/ui/button";
import { SectionReveal } from "@/shared/animations/section-reveal";
import { Stagger, StaggerItem } from "@/shared/animations/stagger";
import { ConciergeEnquiryForm } from "./concierge-enquiry-form";

/**
 * lsahome's Concierge Service page — the trade/white-glove offering that
 * sits apart from the shoppable catalogue (hence the nav divider before it).
 *
 * Visual language follows the Stores page deliberately: same section rhythm
 * (bg-background alternating with bg-muted), same w-[95%] max-w-[88rem]
 * container, same eyebrow/heading/description header block and font-heading
 * titles. No new card shapes or spacing scale introduced.
 */
export function ConciergePageClient({
  concierge,
}: {
  concierge?: ConciergePageConfigV1;
}) {
  const hero = concierge?.hero;
  const process = concierge?.process;
  const audience = concierge?.audience;
  const included = concierge?.included;
  const enquiry = concierge?.enquiry;

  return (
    <div>
      {/* ---------- Hero ---------- */}
      {hero ? (
        <section className="relative w-full overflow-hidden bg-muted">
          {hero.image ? (
            <>
              <Image
                src={hero.image.src}
                alt={hero.image.alt ?? hero.heading}
                fill
                priority
                sizes="100vw"
                className="object-cover object-center"
              />
              <div
                className={`absolute inset-0 ${
                  hero.overlayClassName ??
                  "bg-gradient-to-b from-black/40 via-black/25 to-black/55"
                }`}
              />
            </>
          ) : null}

          <div className="relative mx-auto flex min-h-[380px] w-[95%] max-w-[88rem] items-center py-16 md:min-h-[500px] md:py-24">
            <SectionReveal className="max-w-2xl">
              {hero.eyebrow ? (
                <p
                  className={`mb-3 text-xs font-semibold uppercase tracking-widest ${
                    hero.image ? "text-white/80" : "text-primary"
                  }`}
                >
                  {hero.eyebrow}
                </p>
              ) : null}
              <h1
                className={`font-heading text-3xl font-semibold md:text-5xl lg:text-6xl ${
                  hero.image ? "text-white" : "text-foreground"
                }`}
              >
                {hero.heading}
              </h1>
              {hero.description ? (
                <p
                  className={`mt-4 max-w-xl text-base leading-relaxed md:text-lg ${
                    hero.image ? "text-white/85" : "text-muted-foreground"
                  }`}
                >
                  {hero.description}
                </p>
              ) : null}
            </SectionReveal>
          </div>
        </section>
      ) : null}

      {/* ---------- Process ---------- */}
      {process?.steps?.length ? (
        <section className="w-full bg-background py-14 md:py-20">
          <div className="mx-auto w-[95%] max-w-[88rem]">
            <SectionReveal className="max-w-xl">
              {process.eyebrow ? (
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                  {process.eyebrow}
                </p>
              ) : null}
              <h2 className="font-heading text-2xl font-semibold text-foreground md:text-4xl">
                {process.heading ?? "Consult. Curate. Deliver."}
              </h2>
              {process.subtitle ? (
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {process.subtitle}
                </p>
              ) : null}
            </SectionReveal>

            {/* Numbered because this genuinely is a sequence — the order
                carries information the reader needs. Staggered so the steps
                arrive in that order rather than all at once. */}
            {/* Stagger renders divs, so the <ol>/<li> stay outside it to keep
                the list semantics the numbering implies. */}
            <ol className="mt-10 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-10">
              {process.steps.map((s, i) => (
                <li key={s.step} className="border-t border-border pt-5">
                  <SectionReveal delay={i * 0.08}>
                    <span className="font-heading text-3xl font-normal text-primary">
                      {s.step}
                    </span>
                    <h3 className="mt-3 font-heading text-lg font-semibold text-foreground md:text-xl">
                      {s.title}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                      {s.description}
                    </p>
                  </SectionReveal>
                </li>
              ))}
            </ol>

            {process.ctaLabel ? (
              <SectionReveal className="mt-10 md:mt-12">
                <Button asChild variant="lsahome" size="lg" className="h-12!">
                  <a href={process.ctaHref ?? "#concierge-enquiry"}>
                    {process.ctaLabel}
                  </a>
                </Button>
              </SectionReveal>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* ---------- Who it's for ---------- */}
      {audience?.items?.length ? (
        <section
          className={`w-full py-14 md:py-20 ${
            audience.backgroundColor ? "" : "bg-muted"
          }`}
          style={
            audience.backgroundColor
              ? { backgroundColor: audience.backgroundColor }
              : undefined
          }
        >
          <div className="mx-auto w-[95%] max-w-[88rem]">
            <SectionReveal className="max-w-xl">
              {audience.eyebrow ? (
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                  {audience.eyebrow}
                </p>
              ) : null}
              <h2 className="font-heading text-2xl font-semibold text-foreground md:text-4xl">
                {audience.heading ?? "Who it's for"}
              </h2>
              {audience.subtitle ? (
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {audience.subtitle}
                </p>
              ) : null}
            </SectionReveal>

            <Stagger className="mt-10 grid gap-6 md:mt-14 md:grid-cols-2">
              {audience.items.map((item) => (
                <StaggerItem
                  key={item.title}
                  className="rounded-xl bg-background p-6 md:p-7"
                >
                  <h3 className="font-heading text-lg font-semibold text-foreground md:text-xl">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      {/* ---------- What's included ---------- */}
      {included?.items?.length ? (
        <section className="w-full bg-background py-14 md:py-20">
          <div className="mx-auto w-[95%] max-w-[88rem]">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <SectionReveal>
                {included.eyebrow ? (
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                    {included.eyebrow}
                  </p>
                ) : null}
                <h2 className="font-heading text-2xl font-semibold text-foreground md:text-4xl">
                  {included.heading ?? "Everything taken care of"}
                </h2>

                <ul className="mt-8 space-y-4">
                  {included.items.map((text) => (
                    <li key={text} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
                        <Check
                          className="h-3.5 w-3.5 text-primary"
                          aria-hidden
                        />
                      </span>
                      <span className="text-base leading-relaxed text-foreground">
                        {text}
                      </span>
                    </li>
                  ))}
                </ul>
              </SectionReveal>

              {included.image ? (
                <SectionReveal delay={0.1} className="relative">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
                    <Image
                      src={included.image.src}
                      alt={included.image.alt ?? "Concierge styling"}
                      fill
                      sizes="(min-width: 1024px) 46vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  {included.badge ? (
                    <div className="absolute bottom-4 left-4 rounded-lg border border-border bg-background px-5 py-3">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                        {included.badge.label}
                      </p>
                      <p className="mt-0.5 font-heading text-base font-medium text-foreground">
                        {included.badge.value}
                      </p>
                    </div>
                  ) : null}
                </SectionReveal>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* ---------- Enquiry ---------- */}
      <section
        id="concierge-enquiry"
        className={`w-full scroll-mt-24 py-14 md:py-20 ${
          enquiry?.backgroundColor ? "" : "bg-muted"
        }`}
        style={
          enquiry?.backgroundColor
            ? { backgroundColor: enquiry.backgroundColor }
            : undefined
        }
      >
        <div className="mx-auto w-[95%] max-w-2xl">
          <SectionReveal className="mb-8 text-center md:mb-10">
            {enquiry?.eyebrow ? (
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                {enquiry.eyebrow}
              </p>
            ) : null}
            <h2 className="font-heading text-2xl font-semibold text-foreground md:text-4xl">
              {enquiry?.heading ?? "Start a conversation"}
            </h2>
            {enquiry?.subtitle ? (
              <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
                {enquiry.subtitle}
              </p>
            ) : null}
          </SectionReveal>

          <SectionReveal delay={0.08}>
            <ConciergeEnquiryForm config={enquiry} />
          </SectionReveal>
        </div>
      </section>
    </div>
  );
}
