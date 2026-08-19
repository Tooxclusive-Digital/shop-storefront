import Image from "next/image";
import Link from "next/link";
import { Check, Clock, PenLine } from "lucide-react";
import type { MonogramPageConfigV1 } from "@/config/types/pages/Monogram/monogram-page.types";
import { Button } from "@/shared/ui/button";
import { ScrollReveal, RevealGroup, RevealItem } from "@/shared/animations/scroll-reveal";
import { TextReveal } from "@/shared/animations/text-reveal";
import { ParallaxImage } from "@/shared/animations/parallax-image";
import { MonogramFonts } from "./monogram-fonts";
import { MonogramShowcase } from "./monogram-showcase";
import { MonogramArrangementGuide } from "./monogram-arrangement-guide";
import { MonogramPlacementGuide } from "./monogram-placement-guide";

/**
 * lsahome's Monogram guide — the front door to the "Add a Monogram" option on
 * eligible product pages.
 *
 * Sequence is deliberate and its own: SEE IT (interactive showcase) → HOW IT
 * IS MADE → WHAT IT GOES ON → WHAT TO EXPECT → START. A first-time visitor
 * gets the effect before the explanation, which is the opposite of a
 * text-first pillar layout.
 *
 * Every section is data-gated. The showcase needs real style data and a real
 * product photograph; without them an honest "in development" panel appears
 * instead, because a picker full of invented styles and threads would read as
 * authoritative when it isn't.
 */
export function MonogramPageClient({
  monogram,
}: {
  monogram?: MonogramPageConfigV1;
}) {
  const hero = monogram?.hero;
  const showcase = monogram?.showcase;
  const craft = monogram?.craft;
  const eligibility = monogram?.eligibility;
  const arrangement = monogram?.arrangement;
  const placementGuide = monogram?.placementGuide;
  const practicalities = monogram?.practicalities;
  const closing = monogram?.closing;

  // In-page jump links, built only from sections that actually have data —
  // the page is long once the guide is populated, and a dead anchor is worse
  // than no anchor.
  const jumpLinks = [
    { id: "monogram-showcase", label: "See it" },
    craft?.body || craft?.facts?.length
      ? { id: "monogram-craft", label: "How it's made" }
      : null,
    arrangement?.groups?.length
      ? { id: "monogram-arrangement", label: "Arranging initials" }
      : null,
    placementGuide?.products?.length
      ? { id: "monogram-placement", label: "Size & placement" }
      : null,
    eligibility?.categories?.length
      ? { id: "monogram-eligibility", label: "What it goes on" }
      : null,
    practicalities?.items?.length
      ? { id: "monogram-practicalities", label: "Before you order" }
      : null,
  ].filter(Boolean) as { id: string; label: string }[];

  const showcaseReady =
    !!showcase?.styles?.length && !!showcase?.product?.image;

  return (
    <div>
      <MonogramFonts />

      {/* ---------- Hero ---------- */}
      {hero ? (
        <section className="relative w-full overflow-hidden bg-muted">
          {hero.image ? (
            <>
              <ParallaxImage className="absolute inset-0" strength={10}>
                <Image
                  src={hero.image.src}
                  alt={hero.image.alt ?? hero.heading}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </ParallaxImage>
              <div
                className={`absolute inset-0 ${
                  hero.overlayClassName ??
                  "bg-gradient-to-b from-black/45 via-black/25 to-black/55"
                }`}
              />
            </>
          ) : null}

          <div className="relative mx-auto flex min-h-[400px] w-[95%] max-w-[88rem] items-center py-16 md:min-h-[560px] md:py-24">
            <RevealGroup className="max-w-2xl" trigger="mount" stagger={0.09}>
              {hero.eyebrow ? (
                <p
                  className={`mb-3 text-xs font-semibold uppercase tracking-widest ${
                    hero.image ? "text-white/80" : "text-primary"
                  }`}
                >
                  {hero.eyebrow}
                </p>
              ) : null}
              <TextReveal

                as="h1"

                trigger="mount"

                className={`font-heading text-3xl font-semibold md:text-5xl lg:text-6xl ${
                  hero.image ? "text-white" : "text-foreground"
                }`}

              >
                {hero.heading}

              </TextReveal>
              {hero.description ? (
                <p
                  className={`mt-4 max-w-xl text-base leading-relaxed md:text-lg ${
                    hero.image ? "text-white/85" : "text-muted-foreground"
                  }`}
                >
                  {hero.description}
                </p>
              ) : null}

              {hero.primaryCtaLabel || hero.secondaryCtaLabel ? (
                <div className="mt-7 flex flex-wrap gap-3">
                  {hero.primaryCtaLabel ? (
                    <Button
                      asChild
                      variant="lsahome"
                      size="lg"
                      className="h-12!"
                    >
                      <a href={hero.primaryCtaHref ?? "#monogram-showcase"}>
                        {hero.primaryCtaLabel}
                      </a>
                    </Button>
                  ) : null}
                  {hero.secondaryCtaLabel ? (
                    <Button
                      asChild
                      variant={hero.image ? "lsahomeInverted" : "outline"}
                      size="lg"
                      className="h-12!"
                    >
                      <Link
                        href={hero.secondaryCtaHref ?? "/collections/towels"}
                      >
                        {hero.secondaryCtaLabel}
                      </Link>
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </RevealGroup>
          </div>
        </section>
      ) : null}

      {/* ---------- Jump nav ---------- */}
      {jumpLinks.length > 2 ? (
        <nav
          aria-label="On this page"
          className="sticky top-0 z-30 w-full border-b border-border bg-background/95 backdrop-blur"
        >
          <div className="mx-auto w-[95%] max-w-[88rem]">
            <ul className="flex gap-6 overflow-x-auto py-3.5">
              {jumpLinks.map((l) => (
                <li key={l.id} className="shrink-0">
                  <a
                    href={`#${l.id}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      ) : null}

      {/* ---------- See it on the linen ---------- */}
      <section
        id="monogram-showcase"
        className="w-full scroll-mt-24 bg-background py-14 md:py-20"
      >
        <div className="mx-auto w-[95%] max-w-[88rem]">
          <ScrollReveal className="max-w-xl">
            {showcase?.eyebrow ? (
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                {showcase.eyebrow}
              </p>
            ) : null}
            <TextReveal

              as="h2"

              className="font-heading text-2xl font-semibold text-foreground md:text-4xl"

            >
              {showcase?.heading ?? "See it on the linen"}

            </TextReveal>
            {showcase?.subtitle ? (
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                {showcase.subtitle}
              </p>
            ) : null}
          </ScrollReveal>

          <ScrollReveal delay={0.08} className="mt-10 md:mt-14">
            {showcaseReady ? (
              <MonogramShowcase showcase={showcase} />
            ) : (
              /* Deliberate: no invented styles, threads or sizes. This panel
                 is what a visitor sees until the real library is photographed
                 and confirmed. */
              <div className="rounded-xl border border-dashed border-border bg-muted/40 p-8 text-center md:p-14">
                <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <PenLine className="h-5 w-5 text-primary" aria-hidden />
                </span>
                <h3 className="font-heading text-xl font-medium text-foreground">
                  Our style library is being photographed
                </h3>
                <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-muted-foreground">
                  {showcase?.pendingNote ??
                    "We are finishing stitch samples of every letterform, thread and size so you can see exactly how your monogram will look before you order. Get in touch and we will walk you through the options directly."}
                </p>
                <Button asChild variant="lsahome" className="mt-6">
                  <Link href="/contact">Talk to us about a monogram</Link>
                </Button>
              </div>
            )}
          </ScrollReveal>
        </div>
      </section>

      {/* ---------- How it is made ---------- */}
      {craft?.body || craft?.facts?.length ? (
        <section
          id="monogram-craft"
          className="w-full scroll-mt-16 bg-muted py-14 md:py-20"
        >
          <div className="mx-auto w-[95%] max-w-[88rem]">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <ScrollReveal>
                {craft.eyebrow ? (
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                    {craft.eyebrow}
                  </p>
                ) : null}
                <TextReveal

                  as="h2"

                  className="font-heading text-2xl font-semibold text-foreground md:text-4xl"

                >
                  {craft.heading ?? "How your monogram is made"}

                </TextReveal>
                {craft.body ? (
                  <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                    {craft.body}
                  </p>
                ) : null}

                {craft.facts?.length ? (
                  <dl className="mt-8 divide-y divide-border border-y border-border">
                    {craft.facts.map((f) => (
                      <div
                        key={f.label}
                        className="flex flex-wrap gap-x-6 gap-y-1 py-3.5"
                      >
                        <dt className="w-40 shrink-0 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                          {f.label}
                        </dt>
                        <dd className="text-base text-foreground">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </ScrollReveal>

              {craft.image ? (
                <ScrollReveal delay={0.1} className="relative">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
                    <Image
                      src={craft.image.src}
                      alt={craft.image.alt ?? "Monogram embroidery"}
                      fill
                      sizes="(min-width: 1024px) 46vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                </ScrollReveal>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* ---------- Arranging initials ---------- */}
      {arrangement?.groups?.length ? (
        <section
          id="monogram-arrangement"
          className="w-full scroll-mt-16 bg-background py-14 md:py-20"
        >
          <div className="mx-auto w-[95%] max-w-[88rem]">
            <ScrollReveal className="max-w-2xl">
              {arrangement.eyebrow ? (
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                  {arrangement.eyebrow}
                </p>
              ) : null}
              <TextReveal

                as="h2"

                className="font-heading text-2xl font-semibold text-foreground md:text-4xl"

              >
                {arrangement.heading ?? "Which initial goes where"}

              </TextReveal>
              {arrangement.subtitle ? (
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {arrangement.subtitle}
                </p>
              ) : null}
            </ScrollReveal>

            <MonogramArrangementGuide arrangement={arrangement} />
          </div>
        </section>
      ) : null}

      {/* ---------- Size & placement ---------- */}
      {placementGuide?.products?.length ? (
        <section
          id="monogram-placement"
          className="w-full scroll-mt-16 bg-muted py-14 md:py-20"
        >
          <div className="mx-auto w-[95%] max-w-[88rem]">
            <ScrollReveal className="max-w-2xl">
              {placementGuide.eyebrow ? (
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                  {placementGuide.eyebrow}
                </p>
              ) : null}
              <TextReveal

                as="h2"

                className="font-heading text-2xl font-semibold text-foreground md:text-4xl"

              >
                {placementGuide.heading ?? "Size and placement"}

              </TextReveal>
              {placementGuide.subtitle ? (
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {placementGuide.subtitle}
                </p>
              ) : null}
            </ScrollReveal>

            <MonogramPlacementGuide placementGuide={placementGuide} />
          </div>
        </section>
      ) : null}

      {/* ---------- What it goes on ---------- */}
      {eligibility?.categories?.length ? (
        <section
          id="monogram-eligibility"
          className="w-full scroll-mt-16 bg-background py-14 md:py-20"
        >
          <div className="mx-auto w-[95%] max-w-[88rem]">
            <ScrollReveal className="max-w-xl">
              {eligibility.eyebrow ? (
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                  {eligibility.eyebrow}
                </p>
              ) : null}
              <TextReveal

                as="h2"

                className="font-heading text-2xl font-semibold text-foreground md:text-4xl"

              >
                {eligibility.heading ?? "What can be monogrammed"}

              </TextReveal>
              {eligibility.subtitle ? (
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {eligibility.subtitle}
                </p>
              ) : null}
            </ScrollReveal>

            <RevealGroup className="mt-10 grid gap-6 md:mt-14 md:grid-cols-3">
              {eligibility.categories.map((cat) => (
                <RevealItem key={cat.name}>
                  <div className="overflow-hidden rounded-xl bg-muted">
                    {cat.image ? (
                      <div className="relative aspect-[4/3] w-full overflow-hidden">
                        <Image
                          src={cat.image.src}
                          alt={cat.image.alt ?? cat.name}
                          fill
                          sizes="(min-width: 768px) 30vw, 100vw"
                          className="object-cover"
                        />
                      </div>
                    ) : null}
                    <div className="bg-background p-5 md:p-6">
                      <h3 className="font-heading text-lg font-semibold text-foreground md:text-xl">
                        {cat.href ? (
                          <Link href={cat.href} className="hover:text-primary">
                            {cat.name}
                          </Link>
                        ) : (
                          cat.name
                        )}
                      </h3>
                      {cat.placements?.length ? (
                        <ul className="mt-3 space-y-1.5">
                          {cat.placements.map((p) => (
                            <li
                              key={p}
                              className="flex items-start gap-2 text-base text-muted-foreground"
                            >
                              <Check
                                className="mt-1 h-3.5 w-3.5 shrink-0 text-primary"
                                aria-hidden
                              />
                              {p}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
      ) : null}

      {/* ---------- What to expect ---------- */}
      {practicalities?.items?.length ? (
        <section
          id="monogram-practicalities"
          className="w-full scroll-mt-16 bg-muted py-14 md:py-20"
        >
          <div className="mx-auto w-[95%] max-w-[88rem]">
            <ScrollReveal className="max-w-xl">
              {practicalities.eyebrow ? (
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                  {practicalities.eyebrow}
                </p>
              ) : null}
              <TextReveal

                as="h2"

                className="font-heading text-2xl font-semibold text-foreground md:text-4xl"

              >
                {practicalities.heading ?? "Before you order"}

              </TextReveal>
            </ScrollReveal>

            <RevealGroup className="mt-10 grid gap-6 md:mt-14 md:grid-cols-2">
              {practicalities.items.map((item) => (
                <RevealItem
                  key={item.title}
                  className="flex gap-4 rounded-xl bg-background p-6"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Clock className="h-4 w-4 text-primary" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-base leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
      ) : null}

      {/* ---------- Start ---------- */}
      {closing ? (
        <section className="w-full bg-background py-14 md:py-20">
          <div className="mx-auto w-[95%] max-w-2xl text-center">
            <ScrollReveal>
              <TextReveal

                as="h2"

                className="font-heading text-2xl font-semibold text-foreground md:text-4xl"

              >
                {closing.heading ?? "Ready to add a monogram?"}

              </TextReveal>
              {closing.description ? (
                <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
                  {closing.description}
                </p>
              ) : null}
              {/* The guide is the front door to the PDP option, so the exit
                  says where the toggle actually lives. */}
              {closing.ctaLabel ? (
                <Button
                  asChild
                  variant="lsahome"
                  size="lg"
                  className="mt-7 h-12!"
                >
                  <Link href={closing.ctaHref ?? "/collections/towels"}>
                    {closing.ctaLabel}
                  </Link>
                </Button>
              ) : null}
            </ScrollReveal>
          </div>
        </section>
      ) : null}
    </div>
  );
}
