"use client";

import { useFaqPageController } from "@/features/faq/hooks/use-faq-page-controller";
import { RichText } from "@/shared/ui/rich-text";

export function FaqPageClient() {
  const { sortedCategories, activeCategory, setActiveCategory, activeFaqs } =
    useFaqPageController();

  return (
    <main className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-[95%] max-w-[88rem]">
        <header className="mb-10">
          <h1 className="font-heading text-3xl font-semibold text-foreground md:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-base text-muted-foreground">
            Browse by topic — every answer is on this page.
          </p>
        </header>

        {/* Horizontal category tabs. The row scrolls on narrow screens
            rather than wrapping, so the underline that marks the active
            tab stays on one line and keeps reading as a tab strip. */}
        <div
          role="tablist"
          aria-label="FAQ categories"
          className="no-scrollbar flex gap-8 overflow-x-auto border-b border-border"
        >
          {sortedCategories.map((category) => {
            const isActive = category === activeCategory;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`relative shrink-0 cursor-pointer whitespace-nowrap pb-4 text-lg transition-colors duration-200 md:text-2xl ${
                  isActive
                    ? "font-heading text-foreground"
                    : "font-heading text-muted-foreground hover:text-foreground"
                }`}
              >
                {category}
                {/* The indicator sits on the tab rather than being a
                    separate animated bar — one element, no measuring. */}
                <span
                  aria-hidden
                  className={`absolute inset-x-0 -bottom-px h-0.5 transition-colors duration-200 ${
                    isActive ? "bg-foreground" : "bg-transparent"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Answers render inline. Keyed on the category so switching tabs
            replays the reveal instead of swapping text in place. */}
        <div key={activeCategory} className="mt-10 max-w-4xl space-y-10">
          {activeFaqs.map((faq) => (
            <article key={faq.id}>
              <h2 className="font-heading text-lg font-medium text-foreground md:text-xl">
                {faq.question}
              </h2>
              {/* answer is an HTML string in faq.ts, not plain text. */}
              <RichText html={faq.answer} size="sm" className="mt-3" />
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
