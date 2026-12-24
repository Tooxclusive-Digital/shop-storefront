import type { StorefrontConfigV1 } from "@/config/types/types";
import type {
  MattressPageV1,
  MattressRangeV1,
} from "@/config/types/pages/Product/mattress-page.types";
import type { Product } from "@/features/Products/types/products";
import {
  listStorefrontCategories,
  type StorefrontCollectionsHubResponse,
} from "@/features/Collections/actions/get-collections";
import { getProductBySlugWithVariations } from "@/features/Products/actions/products";
import { getProductReviews } from "@/features/reviews/actions/get-product-reviews";
import { getCategoryHref } from "@/shared/utils/getCategoryHref";
import { toBedProduct } from "../../home/bed/bed-product";
import { linesOf } from "../../product/facts/lines";
import { mattressPageOf } from "../../product/Mattress/page-of";
import { split } from "../../product/Mattress/quote";
import { halves, wordsOf } from "../../product/Mattress/words";
import { MattressHubPage } from "./client";
import type { HubExtra, HubLink, HubMattress } from "./types";
import { hubWords } from "./words";

/** "High Density Foam — for stability" as "High density foam". */
const layerName = (label: string) => {
  const { title } = halves(label);
  return title.charAt(0).toUpperCase() + title.slice(1).toLowerCase();
};

const colourOf = (layer: string) =>
  /latex/i.test(layer)
    ? "#F1E2B4"
    : /memory/i.test(layer)
      ? "#9CC6E3"
      : "#DDE2E7";

/** What is in it, from the layers the mattress's own page lists. The cover
 *  is drawn around them, and the edge support at the end. */
function insideOf(steps: { label: string }[]) {
  const names = steps.map((s) => layerName(s.label));
  const inner = names.filter((n) => !/cover|fabric|edge/i.test(n));
  return {
    layers: inner
      .slice(0, -1)
      .map((name) => ({ name, fill: colourOf(name) })),
    core: inner.at(-1) ?? null,
    edge: names.some((n) => /edge/i.test(n)),
  };
}

/** What sets it apart, less what the list of its layers already says. */
function factsOf(page: MattressPageV1, layers: string[]) {
  const inside =
    page.specs?.find((s) => s.label.trim().toLowerCase() === "inside")
      ?.value ?? layers.join(", ");
  return [
    { label: "Inside", value: inside },
    ...(page.facts ?? []).filter(
      (f) => !inside.toLowerCase().includes(f.value.toLowerCase()),
    ),
  ];
}

/** The theme's own pictures without a background. Those that run off one
 *  side ("tile-") fill their frame like a photo. */
const isCutOut = (src: string) =>
  src.startsWith("/images/lsahome/bed/cut-");

async function toHubMattress(
  config: StorefrontConfigV1,
  slug: string,
  page: MattressPageV1,
): Promise<HubMattress | null> {
  const product = await getProductBySlugWithVariations(slug);
  if (!product) return null;
  const words = wordsOf(config.pages?.product?.bySlug?.[slug]?.sections ?? []);
  const { layers, core, edge } = insideOf(words.layers?.steps ?? []);
  // Nothing to draw, so nothing to press.
  if (!core) return null;

  const reviewsOn = config.meta?.reviews !== false;
  const reviews = reviewsOn
    ? await getProductReviews(product.id).catch(() => [])
    : [];
  const said = reviews.find((r) => r.review?.trim());
  const quote = said ? split(said.review) : null;
  const rating = Number(product.average_rating ?? 0);

  return {
    slug,
    name: product.name,
    short: page.name || product.name,
    image: product.images?.[0]?.src ?? null,
    moq: product.moq,
    bought_by: product.bought_by,
    attributes: product.attributes,
    variations: product.variations,
    feel: page.feel.text,
    layers,
    core,
    edge,
    make: {
      sink: page.feel.sink,
      springs: /spring/i.test(core),
      layers: layers.length,
    },
    photo:
      page.categoryPhoto?.src
        ? page.categoryPhoto
        : page.look === "dark"
          ? page.hero
          : (page.photos?.[1] ?? page.closeUp ?? null),
    facts: factsOf(page, [...layers.map((l) => l.name), core]),
    rating:
      reviewsOn && (product.rating_count ?? 0) > 0 && rating > 0
        ? rating
        : null,
    quote:
      said && quote
        ? {
            text: quote.lead || quote.rest[0],
            by: said.reviewer,
            rating: said.rating,
          }
        : null,
  };
}

/** The category's closing words: their first heading, then the rest. */
function aboutOf(html: string | null | undefined, name: string) {
  if (!html?.trim()) return null;
  const m = /^\s*<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i.exec(html);
  return m
    ? { title: linesOf(m[1]).join(" "), html: html.slice(m[0].length) }
    : { title: `About ${name.toLowerCase()}`, html };
}

/**
 * The mattresses' own category page, or null when this isn't their
 * category, the shop has switched it off, or fewer than two of them have
 * the settings to be drawn: then the ordinary category page is right.
 */
export async function mattressHub({
  config,
  parent: category,
  groups: listedGroups,
}: {
  config: StorefrontConfigV1;
} & Pick<StorefrontCollectionsHubResponse, "parent" | "groups">) {
  const settings = config.pages?.product;
  const range: MattressRangeV1 | undefined = settings?.mattresses;
  const words = hubWords(range);
  if (!range || !words.enabled || category.slug !== words.category) {
    return null;
  }

  const groups = listedGroups.map((g) => g.products ?? []);
  const listed = new Set(groups.flat().map((p) => p.slug));
  const paged = Object.keys(settings?.bySlug ?? {}).flatMap((slug) => {
    const page = listed.has(slug) ? mattressPageOf(config, slug) : null;
    return page ? [{ slug, page }] : [];
  });
  if (paged.length < 2) return null;

  // A group with a mattress in it is of mattresses; the rest go with one.
  const slugsIn = (products: Product[]) => products.map((p) => p.slug);
  const pagedSlugs = new Set(paged.map((p) => p.slug));
  const withMattress = (products: Product[]) =>
    slugsIn(products).some((slug) => pagedSlugs.has(slug));
  const extraSlugs = [
    ...new Set(groups.filter((g) => !withMattress(g)).flatMap(slugsIn)),
  ];

  const [mattresses, extraProducts, categories] = await Promise.all([
    Promise.all(
      paged.map(({ slug, page }) => toHubMattress(config, slug, page)),
    ),
    Promise.all(extraSlugs.map((slug) => getProductBySlugWithVariations(slug))),
    listStorefrontCategories(),
  ]);
  const drawn = mattresses.filter((m): m is HubMattress => !!m);
  if (drawn.length < 2) return null;
  const [left, right] = drawn;

  const inPair = new Set([left.slug, right.slug]);
  const others = [
    ...new Map(
      groups
        .filter(withMattress)
        .flat()
        .filter((p) => !inPair.has(p.slug) && !extraSlugs.includes(p.slug))
        .map((p) => [p.slug, p]),
    ).values(),
  ];

  const place = (slug: string) => {
    const at = words.extras.findIndex((e) => e.slug === slug);
    return at < 0 ? words.extras.length : at;
  };
  const extras = extraProducts
    .flatMap((product): HubExtra[] => {
      if (!product?.variations?.length) return [];
      const said = words.extras.find((e) => e.slug === product.slug);
      const item = toBedProduct(product);
      const image = said?.image?.src
        ? said.image
        : item.image
          ? { src: item.image, alt: product.name }
          : null;
      return [
        {
          item,
          text:
            said?.text?.trim() ||
            linesOf(product.short_description || product.description)[0] ||
            "",
          image,
          cutOut: !!image && isCutOut(image.src),
        },
      ];
    })
    .sort((a, b) => place(a.item.slug) - place(b.item.slug));

  const here = categories.find((c) => c.slug === category.slug);
  const parent = categories.find((c) => c.id === here?.parentId);
  const hrefOf = (c: (typeof categories)[number]) =>
    getCategoryHref({
      slug: c.slug,
      parentId: c.parentId ?? null,
      isHub: c.hasChildren,
    });
  const links = words.more.flatMap((link): HubLink[] => {
    const to = categories.find((c) => c.slug === link.collection);
    if (!to?.productCount || !link.image?.src || !link.label?.trim()) return [];
    return [
      {
        label: link.label,
        href: hrefOf(to),
        image: link.image,
        cutOut: isCutOut(link.image.src),
      },
    ];
  });

  const faqs = [left, right].map(
    (m) => wordsOf(settings?.bySlug?.[m.slug]?.sections ?? []).faq,
  );
  const questions = [
    ...new Map(
      faqs
        .flatMap((f) => f?.items ?? [])
        .filter((q) => q.question?.trim() && q.answer?.trim())
        .map((q) => [q.question.trim().toLowerCase(), q]),
    ).values(),
  ];

  return (
    <MattressHubPage
      title={category.name}
      crumbs={[
        { label: "Home", href: "/" },
        ...(parent ? [{ label: parent.name, href: hrefOf(parent) }] : []),
        { label: category.name },
      ]}
      words={words}
      range={range}
      pair={[left, right]}
      others={others}
      extras={extras}
      questions={questions}
      questionsTitle={faqs[0]?.heading}
      stores={config.pages?.stores?.locations ?? []}
      more={{
        title: words.moreTitle || (parent ? `More in ${parent.name}` : "More"),
        links,
      }}
      about={aboutOf(category.afterContentHtml, category.name)}
    />
  );
}
