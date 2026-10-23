"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import type { Product } from "@/features/Products/types/products";
import { groupTitle } from "@/features/Products/ui/ProductInfo/product-spec-blocks";
import {
  DimensionsDiagram,
  specGroupsWithDiagram,
} from "@/features/Products/ui/ProductInfo/dimensions-diagram";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import type {
  ProductSectionV1,
  ProductBenefitsSectionV1,
  ProductFaqSectionV1,
  ProductIntroSectionV1,
  ProductLayersSectionV1,
  ProductSizeGuideSectionV1,
  ProductSpecsSectionV1,
} from "@/config/types/pages/Product/product-sections.types";

/**
 * The long-form part of a product page — the content that turns a
 * mattress listing into something a shopper can decide from.
 *
 * Copy comes from the theme config (pages.product.bySlug), while the
 * `layers` and `sizeGuide` sections read the product's own spec rows.
 * That split is deliberate: prose is authored once and belongs with the
 * theme, whereas dimensions and construction are facts a merchant edits
 * in the admin and would otherwise have to keep in sync by hand.
 */

const SHELL = "mx-auto w-[95%] max-w-5xl";

/**
 * One `steps` entry at a time — big number, title, description — with
 * prev/next arrows and dot indicators, and the product's exploded-layer
 * photo beside it, large. The photo carries its own 1–N markers, so
 * `steps` has to list the layers in the photo's order for the numbers
 * to line up; only the copy panel advances.
 */
function LayerCarousel({
  section,
  imageLeft,
}: {
  section: ProductIntroSectionV1;
  imageLeft: boolean;
}) {
  const [active, setActive] = useState(0);
  const l = section.layout ?? {};
  const steps = section.steps ?? [];
  const step = steps[active];

  if (!step) return null;

  const goPrev = () => setActive((i) => (i - 1 + steps.length) % steps.length);
  const goNext = () => setActive((i) => (i + 1) % steps.length);

  const heading = section.heading ? (
    <h2 className="font-heading text-2xl font-semibold md:text-3xl">
      {section.heading}
    </h2>
  ) : null;

  const panel = (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground"
        >
          {active + 1}
        </span>
        <h3 className="font-heading text-xl font-semibold text-foreground md:text-2xl">
          {step.label}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
          {step.description}
        </p>
      </div>

      {steps.length > 1 && (
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous layer"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2">
            {steps.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show layer ${i + 1}`}
                aria-current={i === active}
                className={`rounded-full transition-all ${
                  i === active
                    ? "size-2.5 border-2 border-foreground"
                    : "size-1.5 bg-muted-foreground/40 hover:bg-muted-foreground/70"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next layer"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );

  // Without a photo the copy stands on its own at the page's measure.
  if (!section.image?.src) {
    return (
      <div className={SHELL}>
        <div className="flex max-w-xl flex-col gap-8">
          {heading}
          {panel}
        </div>
      </div>
    );
  }

  // Landscape and cropped by default: the cut-outs are portrait with
  // empty space above and below the stack, which would otherwise make
  // this the tallest section on the page.
  const image = (
    <SectionImage
      image={section.image}
      cardClassName={l.imageCardClassName}
      fit={l.imageFit}
      aspect={l.imageAspect ?? "5/4"}
    />
  );

  // A grid so a phone reads heading, photo, then the step: the numbers
  // are in view before the copy that refers to them. On desktop the
  // photo spans every row on the configured side, and the 1fr rows
  // either side centre the heading and step against it.
  const copyCol = imageLeft ? "lg:col-start-2" : "lg:col-start-1";
  return (
    <div className="mx-auto w-[95%] max-w-7xl">
      <div
        className={`grid gap-y-8 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-16 ${
          imageLeft ? "lg:grid-cols-[3fr_2fr]" : "lg:grid-cols-[2fr_3fr]"
        }`}
      >
        {heading && (
          <div className={`lg:row-start-2 ${copyCol}`}>{heading}</div>
        )}
        <div
          className={`lg:row-span-4 lg:row-start-1 ${
            imageLeft ? "lg:col-start-1" : "lg:col-start-2"
          }`}
        >
          {image}
        </div>
        <div className={`lg:row-start-3 ${copyCol}`}>{panel}</div>
      </div>
    </div>
  );
}

function Intro({ section }: { section: ProductIntroSectionV1 }) {
  const l = section.layout ?? {};
  const hasImage = !!section.image?.src;
  const imageLeft = l.imageSide === "left";
  const centred = l.textAlign === "center";

  if (l.variant === "mattressLayers" && section.steps?.length) {
    return <LayerCarousel section={section} imageLeft={imageLeft} />;
  }

  // Inherit the band's colour when one is set, so copy stays legible on
  // a dark background without every section declaring its own text
  // colour. Only the default band falls back to muted body text.
  const onBand = !!l.backgroundClassName || !!l.contentCardClassName;

  const content = (
    <div
      className={`space-y-5 ${centred ? "text-center" : ""} ${
        l.contentCardClassName
          ? `rounded-sm p-8 md:p-12 ${l.contentCardClassName}`
          : ""
      }`}
    >
      {section.eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-70">
          {section.eyebrow}
        </p>
      )}

      {section.heading && (
        <h2
          className={
            l.headingUppercase
              ? "font-heading text-2xl font-semibold uppercase leading-tight tracking-wide md:text-4xl"
              : "font-heading text-2xl font-semibold md:text-3xl"
          }
        >
          {section.heading}
        </h2>
      )}

      {section.steps?.length ? (
        // Numbered callouts, not paragraphs — matches how the diagram
        // beside/below this copy already labels its own parts, so the
        // text reads as the same kind of short, scannable label rather
        // than a full sentence competing with the image for attention.
        //
        // A 3-across grid only when there's no image to share the row
        // with (e.g. the comfort/transition/support zones) — with an
        // image present the steps already sit in a narrower column
        // (split/stacked), where a grid would just squeeze each cell
        // too tight to read.
        <ol
          className={
            hasImage
              ? `space-y-4 ${centred ? "mx-auto max-w-md text-left" : ""}`
              : "grid gap-8 text-left sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {section.steps.map((step, i) => (
            <li key={i} className="flex gap-3">
              <span
                aria-hidden
                className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium ${
                  onBand ? "border-current/40" : "border-border text-muted-foreground"
                }`}
              >
                {i + 1}
              </span>
              <span className="space-y-0.5">
                <span className="block text-sm font-semibold md:text-base">
                  {step.label}
                </span>
                <span
                  className={`block text-sm leading-relaxed md:text-base ${
                    onBand ? "opacity-90" : "text-muted-foreground"
                  }`}
                >
                  {step.description}
                </span>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        section.body.map((para, i) => (
          <p
            key={i}
            className={`text-sm leading-relaxed md:text-base ${
              onBand ? "opacity-90" : "text-muted-foreground"
            }`}
          >
            {para}
          </p>
        ))
      )}
    </div>
  );

  if (!hasImage) {
    // A 3-across steps grid needs the room a single-column reading
    // measure doesn't give it — everything else here (plain paragraphs,
    // a steps list with an image elsewhere) still wants that narrower
    // width. max-w-6xl matches the layers carousel above it, so the two
    // sections line up at the same width down the page.
    const wide = !!section.steps?.length;
    return <div className={`${SHELL} ${wide ? "max-w-6xl" : "max-w-3xl"}`}>{content}</div>;
  }

  const variant = l.variant ?? "split";

  // A diagram that already labels its own parts does not want prose
  // beside it repeating those labels — it wants the width. Copy sits
  // above as a short lead-in and the image runs the full container.
  if (variant === "stacked") {
    return (
      <div className="mx-auto w-[95%] max-w-6xl space-y-10">
        <div className="mx-auto max-w-2xl text-center">{content}</div>
        <SectionImage
          image={section.image!}
          cardClassName={l.imageCardClassName}
          fit={l.imageFit}
          aspect={l.imageAspect}
        />
      </div>
    );
  }

  // Edge to edge, copy overlaid. For an editorial shot that carries the
  // mood rather than information.
  if (variant === "banner") {
    return (
      <div className="relative isolate w-full overflow-hidden">
        <div
          className="relative w-full"
          style={{ aspectRatio: l.imageAspect ?? "21/9" }}
        >
          <Image
            src={section.image!.src}
            alt={section.image!.alt ?? ""}
            fill
            className="object-cover"
            sizes="100vw"
          />
          {/* Scrim: the photo is light across the middle, where the
              copy sits. */}
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-t from-black/70 via-black/30 to-transparent"
          />
        </div>

        <div className="absolute inset-x-0 bottom-0 p-8 text-white md:p-14">
          <div className="mx-auto w-[95%] max-w-2xl text-center">{content}</div>
        </div>
      </div>
    );
  }

  const image = (
    <SectionImage
      image={section.image!}
      cardClassName={l.imageCardClassName}
      fit={l.imageFit}
      aspect={l.imageAspect}
    />
  );

  // The image takes the larger share: a labelled diagram needs the
  // width for its supporting text to stay legible, and the copy beside
  // it is short.
  const cols = imageLeft
    ? "md:grid-cols-[1.4fr_1fr]"
    : "md:grid-cols-[1fr_1.4fr]";

  return (
    <div className={`${SHELL} grid items-center gap-8 ${cols} md:gap-12`}>
      {imageLeft ? (
        <>
          {image}
          {content}
        </>
      ) : (
        <>
          {content}
          {image}
        </>
      )}
    </div>
  );
}

function SectionImage({
  image,
  cardClassName,
  fit = "cover",
  aspect = "4/3",
}: {
  image: { src: string; alt?: string };
  /** Panel behind the image — a diagram reads better on a light card. */
  cardClassName?: string;
  fit?: "cover" | "contain";
  aspect?: string;
}) {
  return (
    <div className={cardClassName ? `rounded-sm ${cardClassName}` : undefined}>
      <div
        className="relative w-full overflow-hidden rounded-sm"
        style={{ aspectRatio: aspect }}
      >
        <Image
          src={image.src}
          alt={image.alt ?? ""}
          fill
          className={fit === "contain" ? "object-contain" : "object-cover"}
          sizes="(min-width: 768px) 50vw, 100vw"
        />
      </div>
    </div>
  );
}

function Benefits({ section }: { section: ProductBenefitsSectionV1 }) {
  return (
    <div className={`${SHELL} max-w-3xl space-y-5`}>
      {section.heading && (
        <h2 className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
          {section.heading}
        </h2>
      )}
      <ul className="space-y-3">
        {section.items.map((item, i) => (
          <li key={i} className="flex gap-3">
            <Check
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-foreground"
            />
            <span className="text-sm leading-relaxed text-muted-foreground md:text-base">
              {item}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Reads the product's `layers` spec group; renders nothing without one. */
function Layers({
  section,
  product,
}: {
  section: ProductLayersSectionV1;
  product: Product;
}) {
  const group = (product.specs ?? []).find((g) => g.group === "layers");
  if (!group?.items?.length) return null;

  const hasImage = !!section.image?.src;

  return (
    <div
      className={`${SHELL} grid gap-8 md:gap-12 ${
        hasImage ? "md:grid-cols-2 md:items-center" : "max-w-3xl"
      }`}
    >
      {hasImage && <SectionImage image={section.image!} />}

      <div className="space-y-5">
        {section.eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {section.eyebrow}
          </p>
        )}
        {section.heading && (
          <h2 className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
            {section.heading}
          </h2>
        )}
        {section.description && (
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
            {section.description}
          </p>
        )}

        {/* Numbered because order is the meaning — a mattress's layers
            run top to bottom. */}
        <ol className="space-y-4 border-l border-border pl-5">
          {group.items.map((item, i) => (
            <li key={item.key} className="relative space-y-1">
              <span
                aria-hidden
                className="absolute -left-[1.6rem] flex size-6 items-center justify-center rounded-full border border-border bg-background text-xs font-medium text-muted-foreground"
              >
                {i + 1}
              </span>
              <p className="text-sm font-medium text-foreground">
                {item.label}
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.unit ? `${item.value} ${item.unit}` : item.value}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** Reads the product's `dimensions` spec group, and its diagram. */
function SizeGuide({
  section,
  product,
}: {
  section: ProductSizeGuideSectionV1;
  product: Product;
}) {
  const group = (product.specs ?? []).find((g) => g.group === "dimensions");
  const items = group?.items ?? [];
  const diagram = product.dimensions_image;
  if (!items.length && !diagram?.src) return null;

  return (
    <div className={`${SHELL} max-w-3xl space-y-5`}>
      <div className="space-y-2">
        {section.heading && (
          <h2 className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
            {section.heading}
          </h2>
        )}
        {section.description && (
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
            {section.description}
          </p>
        )}
      </div>

      <DimensionsDiagram image={diagram} />

      {/* Scrolls inside its own container rather than pushing the page
          wide — eleven sizes is a long table on a phone. */}
      {items.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-sm border-collapse text-left">
            <thead>
              <tr className="border-b border-border">
                <th className="py-3 pr-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Size
                </th>
                <th className="py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Dimensions
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.key} className="border-b border-border/60">
                  <td className="py-3 pr-4 text-sm font-medium text-foreground">
                    {item.label}
                  </td>
                  <td className="py-3 text-sm text-muted-foreground">
                    {item.unit ? `${item.value} ${item.unit}` : item.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Specifications, one tab per spec group.
 *
 * Tabs rather than stacked blocks because the groups are alternatives a
 * shopper picks between — dimensions or construction — not a sequence
 * to read through. It also keeps eleven size rows from pushing the rest
 * of the page down.
 */
function Specs({
  section,
  product,
}: {
  section: ProductSpecsSectionV1;
  product: Product;
}) {
  const groups = specGroupsWithDiagram(product.specs, product.dimensions_image);
  if (!groups.length) return null;

  const value = (g: (typeof groups)[number]) => g.group ?? "ungrouped";

  return (
    <div className={`${SHELL} max-w-3xl`}>
      <div className="space-y-3 text-center">
        {section.heading && (
          <h2 className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
            {section.heading}
          </h2>
        )}
        {section.description && (
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            {section.description}
          </p>
        )}
      </div>

      <Tabs defaultValue={value(groups[0])} className="mt-14 md:mt-16">
        {/* Centred, with a hairline under the row so the active tab sits
            on a rule rather than floating in whitespace. */}
        <TabsList className="mx-auto w-full justify-center gap-0 border-b border-border">
          {groups.map((g) => (
            <TabsTrigger
              key={value(g)}
              value={value(g)}
              className="relative -mb-px border-b border-transparent px-6 pb-4 text-xs font-medium uppercase tracking-[0.15em] text-muted-foreground no-underline! transition-colors data-[state=active]:border-foreground data-[state=active]:font-medium! data-[state=active]:text-foreground"
            >
              {groupTitle(g.group)}
            </TabsTrigger>
          ))}
        </TabsList>

        {groups.map((g) => (
          <TabsContent key={value(g)} value={value(g)} className="pt-8">
            {g.group === "dimensions" && (
              <DimensionsDiagram
                image={product.dimensions_image}
                className="mb-6"
              />
            )}
            <SpecList items={g.items} group={g.group} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

/**
 * Spec rows, styled for a storefront rather than a data table.
 *
 * Construction keeps its order — the layers run top to bottom — but as
 * a rule-separated list with the position set small and quiet, not the
 * numbered badges of an admin form. Everything else is a label/value
 * pair on one line.
 */
function SpecList({
  items,
  group,
}: {
  items: { key: string; label: string; value: string; unit: string | null }[];
  group: string | null;
}) {
  const ordered = group === "layers";

  return (
    <dl className="divide-y divide-border">
      {items.map((item, i) => (
        <div
          key={item.key}
          className="flex items-baseline gap-6 py-4 md:gap-10"
        >
          {ordered && (
            <span
              aria-hidden
              className="w-6 shrink-0 font-heading text-sm text-muted-foreground/60"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
          )}

          <dt className="flex-1 text-sm text-foreground md:text-base">
            {item.label}
          </dt>

          <dd className="text-right text-sm text-muted-foreground md:text-base">
            {item.unit ? `${item.value} ${item.unit}` : item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * FAQ, in the same +/- accordion as the product accordion above it, so
 * the page reads as one design rather than two.
 */
function Faq({ section }: { section: ProductFaqSectionV1 }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (!section.items?.length) return null;

  const hasImage = !!section.image?.src;
  const imageLeft = (section.layout?.imageSide ?? "left") === "left";

  const questions = (
    <div className="space-y-4">
      {section.heading && (
        <h2
          className={`font-heading text-2xl font-semibold text-foreground md:text-3xl ${
            hasImage ? "" : "text-center"
          }`}
        >
          {section.heading}
        </h2>
      )}

      <div>
        {section.items.map((item, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={i} className="border-b border-border">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 py-5 text-left"
              >
                {/* Same face as the Product Details accordion, sized to
                    match its CONTENT text (not its smaller trigger) —
                    this section's own questions read as rows in an
                    accordion, not as headings, so they match that
                    treatment rather than the page's heading font. */}
                <span className="font-sans text-sm font-semibold text-foreground md:text-base">
                  {item.question}
                </span>
                {isOpen ? (
                  <Minus className="h-5 w-5 shrink-0 text-muted-foreground" />
                ) : (
                  <Plus className="h-5 w-5 shrink-0 text-muted-foreground" />
                )}
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ${
                  isOpen ? "max-h-200 pb-6" : "max-h-0"
                }`}
              >
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground md:text-base">
                  {item.answer}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (!hasImage) {
    // Narrow measure when it stands alone — a question and answer read
    // better short, and it keeps the FAQ from competing with the
    // content above it.
    return <div className={`${SHELL} max-w-xl`}>{questions}</div>;
  }

  const media = (
    // Bleeds to the viewport edge on its own side rather than sitting in
    // the page container — the image carries the section and a margin
    // would make it read as just another figure.
    <div className="relative min-h-72 w-full self-stretch md:min-h-128">
      <Image
        src={section.image!.src}
        alt={section.image!.alt ?? ""}
        fill
        className="object-cover"
        sizes="(min-width: 768px) 50vw, 100vw"
      />
    </div>
  );

  // Questions keep the page's inset on their outer side so they line up
  // with the sections above; the image side has none.
  const copy = (
    <div
      className={`flex items-center py-12 md:py-16 ${
        imageLeft
          ? "px-[2.5%] md:pl-10 md:pr-[2.5%]"
          : "px-[2.5%] md:pl-[2.5%] md:pr-10"
      }`}
    >
      <div className="w-full max-w-xl">{questions}</div>
    </div>
  );

  return (
    <div className="grid w-full items-stretch md:grid-cols-2">
      {imageLeft ? (
        <>
          {media}
          {copy}
        </>
      ) : (
        <>
          {copy}
          {media}
        </>
      )}
    </div>
  );
}

export function ProductSections({
  sections,
  product,
}: {
  sections?: ProductSectionV1[];
  product: Product;
}) {
  const visible = (sections ?? []).filter((s) => s.enabled !== false);
  if (!visible.length) return null;

  return (
    <>
      {visible.map((section, i) => (
        <section
          key={`${section.type}-${i}`}
          className={`w-full ${
            // Full-bleed sections pad themselves: a banner not at all,
            // and an FAQ with an edge-to-edge image only on its copy
            // side.
            (section.type === "intro" &&
              section.layout?.variant === "banner") ||
            (section.type === "faq" && section.image?.src)
              ? ""
              : "py-12 md:py-16"
          } ${
            // Intro blocks can paint a full-bleed band; the others sit
            // on the page background.
            (section.type === "intro" && section.layout?.backgroundClassName) ||
            ""
          } ${section.layout?.className ?? ""}`}
        >
          {section.type === "intro" && <Intro section={section} />}
          {section.type === "benefits" && <Benefits section={section} />}
          {section.type === "layers" && (
            <Layers section={section} product={product} />
          )}
          {section.type === "sizeGuide" && (
            <SizeGuide section={section} product={product} />
          )}
          {section.type === "specs" && (
            <Specs section={section} product={product} />
          )}
          {section.type === "faq" && <Faq section={section} />}
        </section>
      ))}
    </>
  );
}
