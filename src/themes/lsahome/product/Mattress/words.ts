import type {
  ProductFaqSectionV1,
  ProductIntroSectionV1,
  ProductSectionV1,
  ProductSpecsSectionV1,
} from "@/config/types/pages/Product/product-sections.types";

/** "Pocket Springs — resilient & supportive" as its two halves. */
export function halves(text: string) {
  const [first, ...rest] = text.split(/\s+[—–]\s+/);
  const second = rest.join(", ").replace(/ & /g, " and ");
  return {
    title: first.trim(),
    text: second ? second.charAt(0).toUpperCase() + second.slice(1) : "",
  };
}

/**
 * The page's long words, found among the sections written for the
 * ordinary page. They are told apart by their shape rather than their
 * place, so one can be moved, reworded or switched off and the rest
 * still land where they belong.
 */
export function wordsOf(sections: ProductSectionV1[]) {
  const on = sections.filter((s) => s.enabled !== false);
  const intros = on.filter((s): s is ProductIntroSectionV1 => s.type === "intro");
  return {
    layers: intros.find(
      (s) => s.layout?.variant === "mattressLayers" && s.steps?.length,
    ),
    zones: intros.find(
      (s) => s.layout?.variant !== "mattressLayers" && s.steps?.length,
    ),
    reasons: intros.find(
      (s) => !s.steps?.length && s.body.some((b) => halves(b).text),
    ),
    specs: on.find((s): s is ProductSpecsSectionV1 => s.type === "specs"),
    faq: on.find((s): s is ProductFaqSectionV1 => s.type === "faq"),
  };
}

export type MattressWords = ReturnType<typeof wordsOf>;
