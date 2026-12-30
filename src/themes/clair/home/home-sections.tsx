import { partOf } from "@/features/edit-mode/part";
import Image from "next/image";
import type {
  HomeSectionV1,
  IntroSectionV1,
  PoliciesSectionV1,
  ServicesMenuSectionV1,
  TeamSectionV1,
  TestimonialsSectionV1,
  WorkGallerySectionV1,
} from "@/config/types/pages/Home/home-sections.types";
import { HomeSections as ModaveHomeSections } from "@/themes/modave/home/blocks/home-sections";
import {
  listServiceCategories,
  listServices,
} from "@/features/Services/actions/services";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";
import { realPhotos } from "@/themes/booking/photos";
import { ServiceRows } from "../services/service-list";
import { ShopSection } from "../shop/shop-section";
import { ClairTeamGrid } from "../team/team-grid";
import ClairVisitSection from "./visit-section";
import { SampleTag } from "@/features/preview/sample-tag";
import { SECTION, SectionHeading, WRAP } from "../ui/section";

// The merchant's statement under the hero. Today's hours and the area are
// already in Asiko's hero, so only the facts they added themselves show.
function IntroSection({ config }: { config: IntroSectionV1 }) {
  if (config.enabled === false || !config.text?.trim()) return null;
  const facts = (config.facts ?? []).filter((f) => f?.trim());

  return (
    <section className={`${SECTION} text-center`}>
      <div className={WRAP}>
        <p className="mx-auto max-w-4xl text-[24px] leading-[1.3] font-semibold tracking-[-0.02em] md:text-[34px]">
          {config.text}
        </p>
        {facts.length ? (
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            {facts.map((fact) => (
              <span
                key={fact}
                className="rounded-lg bg-secondary px-4 py-2 text-[15px] text-secondary-foreground"
              >
                {fact}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

async function ServicesSection({ config }: { config: ServicesMenuSectionV1 }) {
  if (config.enabled === false) return null;
  const [services, categories, profile] = await Promise.all([
    listServices(),
    listServiceCategories(),
    getBookingProfile(),
  ]);
  const active = services.filter((s) => s.isActive).length;
  if (!active) return null;

  return (
    <section id="services" className={`${SECTION} scroll-mt-6`}>
      <div className={WRAP}>
        <SectionHeading
          title={config.title || "Services and prices"}
          linkLabel={config.linkLabel || `See all ${active}`}
          linkHref={config.linkHref || "/services"}
        />
        <ServiceRows
          services={services}
          categories={categories}
          limit={config.maxPerCategory}
          hours={profile?.hours ?? []}
          timezone={profile?.timezone ?? null}
        />
      </div>
    </section>
  );
}

// A one-person business has nobody to choose between, so it hides.
async function TeamSection({ config }: { config: TeamSectionV1 }) {
  if (config.enabled === false) return null;
  const [profile, services] = await Promise.all([
    getBookingProfile(),
    listServices(),
  ]);
  const team = profile?.team ?? [];
  if (team.length < 2) return null;

  return (
    <section id="team" className={SECTION}>
      <div className={WRAP}>
        <SectionHeading title={config.title || "The team"} />
        <ClairTeamGrid
          team={team}
          slugs={Object.fromEntries(
            services
              .filter((s) => s.isActive && s.isBookableOnline)
              .map((s) => [s.id, s.slug]),
          )}
          hours={profile?.hours}
          timezone={profile?.timezone}
        />
      </div>
    </section>
  );
}

// Six on the homepage; every photo is on /gallery.
function WorkSection({ config }: { config: WorkGallerySectionV1 }) {
  const all = realPhotos(config.items);
  const items = all.slice(0, 6);
  if (config.enabled === false || !items.length) return null;
  const link =
    config.linkLabel && config.linkHref
      ? { label: config.linkLabel, href: config.linkHref }
      : all.length > items.length
        ? { label: "See all our work", href: "/gallery" }
        : null;

  return (
    <section id="work" className={SECTION}>
      <div className={WRAP}>
        <SectionHeading
          title={config.title || "Recent work"}
          linkLabel={link?.label}
          linkHref={link?.href}
        />
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4">
          {items.map((item, i) => (
            <div
              key={`${item.src}:${i}`}
              className="relative aspect-4/3 overflow-hidden rounded-[14px] bg-muted"
            >
              <Image
                src={item.src}
                alt={item.alt ?? ""}
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ReviewsSection({ config }: { config: TestimonialsSectionV1 }) {
  const items = (config.items ?? []).filter((t) => t.quote?.trim()).slice(0, 3);
  if (config.enabled === false || !items.length) return null;

  return (
    <section className={SECTION}>
      <div className={WRAP}>
        <div className="grid gap-7 border-t border-border pt-10 md:grid-cols-3 md:gap-10">
          {items.map((t, i) => (
            <figure key={`${t.name}:${i}`}>
              <blockquote className="mb-3 text-[20px] leading-[1.4] font-medium text-pretty">
                {t.quote}
                <SampleTag of={config} inline />
              </blockquote>
              <figcaption className="text-[16px] text-muted-foreground">
                {[t.name, t.role].filter(Boolean).join(", ")}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function PoliciesSection({ config }: { config: PoliciesSectionV1 }) {
  const items = (config.items ?? []).filter((i) => i.title || i.text);
  if (config.enabled === false || !items.length) return null;

  return (
    <section className={SECTION}>
      <div className={WRAP}>
        <SectionHeading
          title={config.title || "Before you book"}
          linkLabel={config.linkLabel ?? "Read the booking terms"}
          linkHref={config.linkHref ?? "/pages/booking-tos"}
        />
        <div className="grid gap-6 md:grid-cols-3 md:gap-10">
          {items.map((item) => (
            <div key={item.title}>
              <h3 className="mb-2 text-[17px] font-semibold">{item.title}</h3>
              <p className="text-[16px] leading-normal text-muted-foreground">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Asiko renders the booking and shop sections itself and hands every other
 * type to modave's dispatcher one at a time, so the merchant's order holds
 * across both. A merchant's sections are
 * never dropped: one written on Suku (the intro, say) shows here too.
 */
export function HomeSections({ sections }: { sections?: HomeSectionV1[] }) {
  if (!sections?.length) return null;

  // With the policies left off the page, the one about moving a booking
  // stands under the opening hours.
  const policies = sections.find((s) => s.type === "policies");
  const note =
    policies?.enabled === false
      ? policies.items?.find((i) => i.title === "Changes")?.text
      : undefined;

  return (
    <div>
      {sections.map(
        partOf((section, idx) => {
          const key = `${section.type}-${idx}`;
          switch (section.type) {
            case "intro":
              return <IntroSection key={key} config={section} />;
            case "servicesMenu":
              return <ServicesSection key={key} config={section} />;
            case "team":
              return <TeamSection key={key} config={section} />;
            case "workGallery":
              return <WorkSection key={key} config={section} />;
            case "testimonials":
              return <ReviewsSection key={key} config={section} />;
            case "visit":
              return (
                <ClairVisitSection key={key} config={section} note={note} />
              );
            case "policies":
              return <PoliciesSection key={key} config={section} />;
            case "latestProducts":
            case "bestSellersProducts":
            case "onSaleProducts":
              return <ShopSection key={key} config={section} />;
            default:
              return <ModaveHomeSections key={key} sections={[section]} />;
          }
        }),
      )}
    </div>
  );
}
