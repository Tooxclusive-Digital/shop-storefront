import type { ReactNode } from "react";
import { FaInstagram } from "react-icons/fa6";
import { MapPin, Phone, Mail } from "lucide-react";
import type { ContactSectionV1 } from "@/config/types/contact.types";
import {
  ScrollReveal,
  RevealGroup,
  RevealItem,
} from "@/shared/animations/scroll-reveal";
import { TextReveal } from "@/shared/animations/text-reveal";
import { resolveMapEmbedUrl } from "@/features/Contact/lib/map-embed-url";

type MapCardsSection = ContactSectionV1 & {
  layout: Extract<ContactSectionV1["layout"], { variant: "mapCards" }>;
};

/**
 * A phone number from config, as a bare string of digits.
 *
 * Takes unknown rather than string: `info.whatsapp` holds a plain
 * number string in seed configs but an object ({ enabled, agents, ... })
 * elsewhere, and this runs in a Server Component — calling .replace on
 * the object threw during render and took the whole page down with it.
 * TypeScript could not catch it because the config is parsed from the
 * database at runtime.
 */
/** Matches the contact page, which labels a social row by its platform. */
function titleCase(str: string) {
  return str ? str[0].toUpperCase() + str.slice(1) : str;
}

function normalizePhone(p?: unknown): string {
  return typeof p === "string" ? p.replace(/\s+/g, "") : "";
}

// andrea's homepage "get in touch" section — map on one side, a card
// grid of contact methods on the other, no form. Distinct component
// from the shared ContactSectionCompact (form + side image) other
// themes use; wired in via ThemeComponents.HomeContactSection.
export function ContactSection({ section }: { section?: ContactSectionV1 }) {
  const cfg: MapCardsSection | null =
    section && section.layout?.variant === "mapCards"
      ? (section as MapCardsSection)
      : null;

  if (!cfg) return null;

  const { title, subtitle, info, layout } = cfg;
  const mapPosition = layout.mapPosition ?? "left";

  // Same rule as the shared contact page: supplying a URL turns the map
  // on, and `enabled` exists only to suppress one whose URL we want to
  // keep. Optional here too, so a mapCards section without a map is the
  // cards on their own rather than an empty bordered box.
  // Two address shapes are in play. Seed configs carry a locations
  // array of { label, address }; the customiser's contact editor writes
  // a flat info.address instead. The contact page already reads both, so
  // an address typed in the customiser showed up there but not here —
  // this section only knew about locations.
  // The customiser writes a flat info.address; seed configs carry a
  // locations array. Flat wins: it is what a merchant just typed, while
  // locations is the shipped default that would otherwise shadow it.
  const location = info?.locations?.[0];
  const address = info?.address ?? location?.address;

  // Falls back to whichever address shape config supplied, so the map is
  // not a second hardcoded copy of a place already named in config.
  const mapUrl = resolveMapEmbedUrl(layout.map?.embedUrl, address);
  const mapEnabled = layout.map?.enabled ?? Boolean(mapUrl);
  const mapHeight = layout.map?.heightClassName ?? "h-full min-h-[500px]";

  const social = info?.social?.find((s) => s.platform === "instagram");
  // Only accept a whatsapp value that is actually a number. The object
  // shape carries its number at agents[0].phone instead, so reach for
  // that before giving up.
  const whatsappRaw: unknown = info?.whatsapp;
  const whatsappNumber =
    typeof whatsappRaw === "string"
      ? whatsappRaw
      : ((whatsappRaw as { agents?: { phone?: string }[] } | undefined)
          ?.agents?.[0]?.phone ?? undefined);

  // Guarded on string: a number in config would otherwise produce a
  // card linking to an empty wa.me/ URL.
  const phoneRaw: unknown = info?.phone?.[0] ?? whatsappNumber;
  const phone =
    typeof phoneRaw === "string" && phoneRaw.trim() ? phoneRaw : undefined;
  const email = info?.email?.[0];

  type Card = {
    icon: ReactNode;
    /** The field heading — "Phone", "Email", "Address", "Instagram". */
    label: string;
    title: string;
    /** Only locations carry one, e.g. "BASED IN". */
    sublabel?: string;
    href?: string;
  };

  const cards: Card[] = [];

  // Same fields, order and labels as the contact page's details column
  // (Phone, Email, Address, Instagram), so the two read as one site
  // rather than two designs of the same information.
  if (phone) {
    cards.push({
      icon: <Phone className="size-5" />,
      label: "Phone",
      title: phone,
      href: `tel:${normalizePhone(phone)}`,
    });
  }
  if (email) {
    cards.push({
      icon: <Mail className="size-5" />,
      label: "Email",
      title: email,
      href: `mailto:${email}`,
    });
  }
  if (address) {
    cards.push({
      icon: <MapPin className="size-5" />,
      label: "Address",
      title: address,
      // Only when the address came from that location. Reading the
      // label unconditionally paired a customiser-typed address with
      // the seed entry's "BASED IN" — two unrelated sources in one card.
      sublabel: info?.address ? undefined : location?.label,
    });
  }
  if (social) {
    cards.push({
      icon: <FaInstagram className="size-5" />,
      label: titleCase(social.platform),
      title: social.handle ?? social.label ?? social.href ?? "",
      href: social.href,
    });
  }

  const mapBlock =
    mapEnabled && mapUrl ? (
      // Travels in from the edge it occupies, so the two columns meet in
      // the middle rather than both arriving from below.
      <ScrollReveal
        direction={mapPosition === "left" ? "left" : "right"}
        className="overflow-hidden rounded-lg border bg-background"
      >
        <div className={`w-full ${mapHeight}`}>
          <iframe
            title={layout.map?.title ?? "Map"}
            src={mapUrl}
            className="h-full w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </ScrollReveal>
    ) : null;

  const detailsBlock = (
    <div>
      {title && (
        <TextReveal
          as="h2"
          stagger={0.05}
          className="font-heading text-3xl md:text-4xl font-normal text-foreground"
        >
          {title}
        </TextReveal>
      )}
      {subtitle && (
        <ScrollReveal delay={0.1}>
          <p className="mt-2 text-xl text-primary">{subtitle}</p>
        </ScrollReveal>
      )}

      {cards.length > 0 && (
        <RevealGroup
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6"
          delay={0.15}
        >
          {cards.map((card, i) => {
            const content = (
              // Icon beside the text rather than stacked above it: three
              // single-line facts were taking ~250px each on mobile,
              // most of it whitespace between an icon and the words it
              // belongs to.
              <div className="flex items-start gap-4">
                <div className="mt-0.5 shrink-0 text-primary">{card.icon}</div>
                <div className="min-w-0">
                  {/* Label first. Rendered under the value it described,
                      "BASED IN" read as a caption for the next card
                      rather than context for this one. */}
                  <div className="text-[0.7rem] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    {card.label}
                  </div>
                  {card.sublabel && (
                    <div className="mt-1 text-sm font-semibold text-foreground">
                      {card.sublabel}
                    </div>
                  )}
                  <div className="mt-1 text-base font-semibold break-words text-foreground">
                    {card.title}
                  </div>
                </div>
              </div>
            );

            return card.href ? (
              <RevealItem key={i}>
                <a
                  href={card.href}
                  target={card.href.startsWith("http") ? "_blank" : undefined}
                  rel={card.href.startsWith("http") ? "noreferrer" : undefined}
                >
                  {content}
                </a>
              </RevealItem>
            ) : (
              <RevealItem key={i}>{content}</RevealItem>
            );
          })}
        </RevealGroup>
      )}
    </div>
  );

  return (
    <section className="min-h-[85svh] flex items-center py-16 md:py-20">
      {/* Two columns only when there is a map to fill one. Left at
          lg:grid-cols-2 without it, the cards sit in a half-width
          column beside an empty gap. */}
      <div
        className={[
          "w-[95%] mx-auto grid grid-cols-1 gap-10 items-stretch",
          mapBlock ? "lg:grid-cols-2" : "",
        ].join(" ")}
      >
        {mapBlock && mapPosition === "left" ? (
          <>
            {mapBlock}
            {detailsBlock}
          </>
        ) : (
          <>
            {detailsBlock}
            {mapBlock}
          </>
        )}
      </div>
    </section>
  );
}
