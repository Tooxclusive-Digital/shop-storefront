import type { ReactNode } from "react";

const PROSE =
  "prose prose-neutral max-w-none text-[.9rem] leading-6 dark:prose-invert sm:text-[1rem]";

/**
 * With `container` (the theme's page container), the text is a readable
 * column starting at the header's edge, and `aside` (the share bar) sits
 * beside it on wide screens. Without it, the original centred column.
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
        <div className="lg:grid lg:grid-cols-[minmax(0,48rem)_auto] lg:gap-16">
          <div className={PROSE} dangerouslySetInnerHTML={{ __html: html }} />
          {aside ? <div>{aside}</div> : null}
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
