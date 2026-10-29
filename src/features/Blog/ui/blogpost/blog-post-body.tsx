import type { ReactNode } from "react";

const PROSE =
  "prose prose-neutral max-w-none text-[.9rem] leading-6 dark:prose-invert sm:text-[1rem]";

/**
 * With `container` (the theme's page container), the text is a readable
 * column centred in it, and `aside` (the share bar) sits just left of the
 * text on wide screens. Without it, the original centred column.
 */
export function BlogPostBody({
  html,
  container,
  aside,
}: {
  html: string;
  container?: string;
  aside?: ReactNode;
}) {
  if (container) {
    return (
      <section className={`${container} py-10`}>
        {/* Equal side columns, each at least the share bar's width, keep
            the text centred; the share bar sits in the left one, against
            the text. The text comes first for screen readers and on small
            screens. */}
        <div className="lg:grid lg:grid-cols-[minmax(4rem,1fr)_minmax(0,48rem)_minmax(4rem,1fr)] lg:gap-10">
          <div
            className={`${PROSE} lg:col-start-2 lg:row-start-1`}
            dangerouslySetInnerHTML={{ __html: html }}
          />
          {aside ? (
            <div className="lg:col-start-1 lg:row-start-1 lg:flex lg:items-start lg:justify-end">
              {aside}
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <div className={PROSE} dangerouslySetInnerHTML={{ __html: html }} />
    </section>
  );
}
