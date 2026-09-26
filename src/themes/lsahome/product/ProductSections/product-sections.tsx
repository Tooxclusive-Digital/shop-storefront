"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import type { Product } from "@/features/Products/types/products";
import { groupTitle } from "@/features/Products/ui/ProductInfo/product-spec-blocks";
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
 * The exploded-layer diagram, drawn as native SVG — all 6 layers
 * labelled at once with dashed leader lines, no active/inactive state,
 * matching the reference exactly (LSA's own reference recreation of a
 * mattress cutaway, not a generic stock diagram). Layout is intentionally
 * hand-placed rather than derived from a formula: this exact shape (top
 * face + thin front edge per slab, alternating left/right label
 * columns, a centred top label) is what the reference uses, and
 * deriving it generically from arbitrary `steps` data produced a
 * visibly flatter, lower-contrast result in an earlier pass. Coordinates
 * assume exactly the 6 layers below; a product with a different number
 * of layers needs its own hand-placed variant rather than this one
 * stretched or compressed.
 */
function MattressLayerDiagram() {
  return (
    <svg
      viewBox="0 0 1400 1000"
      className="w-full"
      role="img"
      aria-label="Mattress construction, layer by layer: knitted fabric, latex foam, soft high density foam, memory foam, hard high density foam, edge support"
    >
      <g transform="translate(100,0)">
        {/* Each slab has a real front edge (~50-70px) so the stack
            reads as thick foam, not paper-thin sheets. Vertical label
            spacing below was recomputed to give each multi-line label
            block (some run to 6 lines) genuine clearance from its
            neighbour — the previous pass had "Soft high density foam"
            and "Hard high density foam" overlapping because their
            blocks were spaced closer than either block's own height. */}

        {/* Edge support (bottom) */}
        <g>
          <polygon points="380,730 890,730 960,774 290,774" fill="#3f4d44" />
          <polygon points="290,774 960,774 960,838 290,838" fill="#26302a" />
        </g>

        {/* Hard high density foam */}
        <g>
          <polygon points="392,664 878,664 948,700 302,700" fill="#f4f4f1" />
          <polygon points="302,700 948,700 948,730 302,730" fill="#cfccc2" />
        </g>

        {/* Memory foam */}
        <g>
          <polygon points="398,610 872,610 942,644 308,644" fill="#e9e8e2" />
          <polygon points="308,644 942,644 942,664 308,664" fill="#c2beb2" />
        </g>

        {/* Soft high density foam (dotted texture) */}
        <g>
          <polygon points="392,554 878,554 948,590 302,590" fill="#b9beb7" />
          <polygon points="302,590 948,590 948,610 302,610" fill="#848d80" />
          <clipPath id="mattressDotClip">
            <polygon points="392,554 878,554 948,590 302,590" />
          </clipPath>
          <g clipPath="url(#mattressDotClip)" fill="#838d81" opacity={0.55}>
            {[
              370, 402, 434, 466, 498, 530, 562, 594, 626, 658, 690, 722, 754,
              786, 818, 850, 882, 914,
            ].map((x) => (
              <circle key={`dot-top-${x}`} cx={x} cy={569} r={2.6} />
            ))}
            {[
              386, 418, 450, 482, 514, 546, 578, 610, 642, 674, 706, 738, 770,
              802, 834, 866, 898,
            ].map((x) => (
              <circle key={`dot-bot-${x}`} cx={x} cy={580} r={2.6} />
            ))}
          </g>
        </g>

        {/* Latex foam */}
        <g>
          <polygon points="398,494 872,494 942,530 308,530" fill="#dedfd7" />
          <polygon points="308,530 942,530 942,554 308,554" fill="#aeab9e" />
        </g>

        {/* Knitted fabric (top) */}
        <g>
          <polygon points="392,420 878,420 948,460 302,460" fill="#4a5c50" />
          <polygon points="302,460 948,460 948,494 302,494" fill="#33413a" />
        </g>

        {/* Labels + leader lines. Each leader points at its own slab's
            front-edge midpoint; each label block is vertically centred
            on its own leader, with enough clearance above/below to
            never touch the block above or below it on the same side. */}
        <g fontFamily="Arial, Helvetica, sans-serif">
          {/* Knitted fabric — top, centred, 3 lines: sits entirely
              above the stack, so no side-collision risk. */}
          <line x1={650} y1={428} x2={650} y2={340} stroke="#8b9187" strokeWidth={1.5} strokeDasharray="4,4" />
          <text x={650} y={310} textAnchor="middle" fontSize={24} fontWeight={700} fill="#232a25">Knitted fabric</text>
          <text x={650} y={336} textAnchor="middle" fontSize={16} fill="#5c6660">Made with tencel. For comfort</text>
          <text x={650} y={357} textAnchor="middle" fontSize={16} fill="#5c6660">and protection</text>

          {/* Left column, top to bottom: Latex foam (4 lines), Memory
              foam (4 lines), Edge support (4 lines). Centres at 130,
              310, 490 in local block-space below give each ~150px of
              vertical room — comfortably more than the ~110px a 4-line
              block actually needs at this font size/line-height. */}

          {/* Latex foam — left, leader points at latex foam's edge */}
          <line x1={300} y1={512} x2={165} y2={512} stroke="#8b9187" strokeWidth={1.5} strokeDasharray="4,4" />
          <text x={155} y={452} textAnchor="end" fontSize={24} fontWeight={700} fill="#232a25">Latex foam</text>
          <text x={155} y={480} textAnchor="end" fontSize={16} fill="#5c6660">For breathability,</text>
          <text x={155} y={502} textAnchor="end" fontSize={16} fill="#5c6660">comfort and spine</text>
          <text x={155} y={524} textAnchor="end" fontSize={16} fill="#5c6660">alignment</text>

          {/* Memory foam — left, leader points at memory foam's edge.
              Its own label block (452–580) sits well clear of Latex
              foam's block above (452–524) and Edge support's block
              below (starts 700+), with >150px between block centres. */}
          <line x1={300} y1={627} x2={165} y2={627} stroke="#8b9187" strokeWidth={1.5} strokeDasharray="4,4" />
          <text x={155} y={600} textAnchor="end" fontSize={24} fontWeight={700} fill="#232a25">Memory foam</text>
          <text x={155} y={628} textAnchor="end" fontSize={16} fill="#5c6660">Absorbs weight thereby</text>
          <text x={155} y={650} textAnchor="end" fontSize={16} fill="#5c6660">relieving pressure from</text>
          <text x={155} y={672} textAnchor="end" fontSize={16} fill="#5c6660">keypoints</text>

          {/* Edge support — left, bottom. 4 lines, sits below Memory
              foam's block with a clear gap (Memory ends ~672, Edge
              starts at 730). */}
          <line x1={305} y1={802} x2={165} y2={802} stroke="#8b9187" strokeWidth={1.5} strokeDasharray="4,4" />
          <text x={155} y={775} textAnchor="end" fontSize={24} fontWeight={700} fill="#232a25">Edge support</text>
          <text x={155} y={803} textAnchor="end" fontSize={16} fill="#5c6660">A firm perimeter to make getting in</text>
          <text x={155} y={825} textAnchor="end" fontSize={16} fill="#5c6660">and out of bed easier and minimize</text>
          <text x={155} y={847} textAnchor="end" fontSize={16} fill="#5c6660">sinking along the edges</text>

          {/* Right column, top to bottom: Soft high density foam (6
              lines — 2-line title + 4-line description, the tallest
              block here) then Hard high density foam (5 lines). Soft's
              block runs roughly 470–660 (190px tall); Hard's starts at
              690 — a real ~30px gap between them, where the previous
              version had them overlapping by ~40px. */}

          {/* Soft high density foam — right */}
          <line x1={965} y1={575} x2={1095} y2={575} stroke="#8b9187" strokeWidth={1.5} strokeDasharray="4,4" />
          <text x={1105} y={500} textAnchor="start" fontSize={24} fontWeight={700} fill="#232a25">Soft high</text>
          <text x={1105} y={528} textAnchor="start" fontSize={24} fontWeight={700} fill="#232a25">density foam</text>
          <text x={1105} y={556} textAnchor="start" fontSize={16} fill="#5c6660">For cushioning between</text>
          <text x={1105} y={578} textAnchor="start" fontSize={16} fill="#5c6660">the support layer and</text>
          <text x={1105} y={600} textAnchor="start" fontSize={16} fill="#5c6660">comfort layer so the</text>
          <text x={1105} y={622} textAnchor="start" fontSize={16} fill="#5c6660">mattress isn&apos;t too firm</text>

          {/* Hard high density foam — right, starts at 690, clear of
              Soft's block above (which ends at 622) */}
          <line x1={965} y1={715} x2={1095} y2={715} stroke="#8b9187" strokeWidth={1.5} strokeDasharray="4,4" />
          <text x={1105} y={690} textAnchor="start" fontSize={24} fontWeight={700} fill="#232a25">Hard high</text>
          <text x={1105} y={718} textAnchor="start" fontSize={24} fontWeight={700} fill="#232a25">density foam</text>
          <text x={1105} y={746} textAnchor="start" fontSize={16} fill="#5c6660">For durable support and</text>
          <text x={1105} y={768} textAnchor="start" fontSize={16} fill="#5c6660">to reduce sagging and</text>
          <text x={1105} y={790} textAnchor="start" fontSize={16} fill="#5c6660">indentations</text>
        </g>
      </g>
    </svg>
  );
}

/**
 * One `steps` entry at a time — big number, title, description — with
 * prev/next arrows and dot indicators, and the hand-drawn mattress-layer
 * diagram beside it, large. The diagram itself always shows all 6
 * layers labelled (it has no active/inactive state of its own — see
 * MattressLayerDiagram); only the copy panel advances through `steps`.
 */
function LayerCarousel({
  section,
  imageLeft,
}: {
  section: ProductIntroSectionV1;
  imageLeft: boolean;
}) {
  const [active, setActive] = useState(0);
  const steps = section.steps ?? [];
  const step = steps[active];

  if (!step) return null;

  const goPrev = () => setActive((i) => (i - 1 + steps.length) % steps.length);
  const goNext = () => setActive((i) => (i + 1) % steps.length);

  const copy = (
    <div className="flex flex-col gap-8">
      {section.heading && (
        <h2 className="font-heading text-2xl font-semibold md:text-3xl">
          {section.heading}
        </h2>
      )}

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

  // min-w rather than w-full: the SECTION around this got narrower (see
  // below), but the diagram itself has to hold its drawn scale rather
  // than shrink to fit that narrower box the way w-full would — it
  // carries 6 labels of its own and gets illegible if it shrinks with
  // the column. On a viewport too narrow for both the min-width
  // diagram and a readable copy column side by side, this is the
  // element that's allowed to force horizontal scroll on its own row,
  // not the whole page.
  const diagram = (
    <div className="min-w-160 max-w-full overflow-x-auto lg:min-w-168">
      <MattressLayerDiagram />
    </div>
  );

  return (
    // Pulled back in from the earlier near-full-bleed 97%/1800px — this
    // section now shares the same measure the rest of the page's
    // sections use one size up (max-w-7xl vs SHELL's max-w-5xl),
    // instead of running wider than everything around it. The diagram
    // keeps its own scale via the min-width above regardless of this
    // container's width.
    <div className="mx-auto w-[95%] max-w-7xl">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-16">
        {imageLeft ? (
          <>
            <div className="lg:w-3/5">{diagram}</div>
            <div className="lg:w-2/5">{copy}</div>
          </>
        ) : (
          <>
            <div className="lg:w-2/5">{copy}</div>
            <div className="lg:w-3/5">{diagram}</div>
          </>
        )}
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

/** Reads the product's `dimensions` spec group. */
function SizeGuide({
  section,
  product,
}: {
  section: ProductSizeGuideSectionV1;
  product: Product;
}) {
  const group = (product.specs ?? []).find((g) => g.group === "dimensions");
  if (!group?.items?.length) return null;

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

      {/* Scrolls inside its own container rather than pushing the page
          wide — eleven sizes is a long table on a phone. */}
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
            {group.items.map((item) => (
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
  const groups = (product.specs ?? []).filter((g) => g.items?.length);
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
