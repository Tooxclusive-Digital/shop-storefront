// src/features/faq/hooks/use-faq-page-controller.ts
"use client";

import { useMemo, useState } from "react";
import { faqs } from "@/shared/assets/data/faq";
import {
  groupFaqsByCategory,
  sortCategories,
  type Faq,
} from "@/features/faq/lib/faq-grouping";

/**
 * One category at a time, shown in full.
 *
 * Replaces the previous two-column grid that truncated each category to
 * four questions behind a "See more" toggle and linked every question out
 * to its own page. Answers are short enough to read inline, so a detail
 * route per question was a navigation cost with nothing behind it.
 */
export function useFaqPageController() {
  const grouped = useMemo(() => groupFaqsByCategory(faqs), []);
  const sortedCategories = useMemo(
    () => sortCategories(Object.keys(grouped)),
    [grouped],
  );

  // Defaults to the first category rather than null so the page never
  // renders a bare row of tabs with nothing under it.
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const active = activeCategory ?? sortedCategories[0] ?? null;

  const activeFaqs: Faq[] = active ? (grouped[active] ?? []) : [];

  return {
    grouped,
    sortedCategories,
    activeCategory: active,
    setActiveCategory,
    activeFaqs,
  };
}
