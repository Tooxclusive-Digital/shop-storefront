import type { ReactNode } from "react";

/**
 * A part of the page the merchant can pick in the customiser: "header",
 * "hero", "footer", or a section as "home:2:latestProducts" (its page, its
 * place in the saved list and its type).
 *
 * The mark is on the page only in the customiser. A shopper's page has no
 * trace of it.
 */

type Marked = { part?: string };

/** Names each section, for partOf below. Leaves them alone outside the
 *  customiser. */
export function nameSections<T extends { type: string }>(
  page: string,
  sections: T[] | undefined,
  editing: boolean,
): T[] | undefined {
  if (!editing) return sections;
  return sections?.map((section, i) => ({
    ...section,
    part: `${page}:${i}:${section.type}`,
  }));
}

export const partName = (section: object) => (section as Marked).part;

/** Wraps what a section list draws for each section in its mark. A hidden
 *  section draws nothing, whether or not its theme looks. */
export function partOf<T extends object>(
  render: (section: T, index: number) => ReactNode,
) {
  return function marked(section: T, index: number): ReactNode {
    if ((section as { enabled?: boolean }).enabled === false) return null;
    const drawn = render(section, index);
    const part = partName(section);
    if (!part || !drawn) return drawn;
    // A box of its own, so the list's spacing falls on it as it did on the
    // section; a section that turns out empty takes no space.
    return (
      <div key={part} data-part={part} className="empty:hidden">
        {drawn}
      </div>
    );
  };
}

/** Marks a part that isn't in a list, without a box of its own: a header
 *  that sticks to the top still sticks. */
export function Part({
  name,
  children,
}: {
  name?: string | false;
  children: ReactNode;
}) {
  if (!name) return <>{children}</>;
  return (
    <div data-part={name} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
