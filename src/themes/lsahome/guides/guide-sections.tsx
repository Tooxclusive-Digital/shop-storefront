"use client";

import type { GuideSectionV1 } from "@/config/types/pages/Guides/guides.types";

/**
 * Renders a guide's sections — headings, prose, bullets and tables.
 *
 * Split out from the page component so a second surface (a PDP modal,
 * say) could render the same config without duplicating the table
 * markup. `headingLevel` exists for that: a surface with its own <h1>
 * uses <h2> here, one nested deeper uses <h3>.
 */
export function GuideSections({
  sections,
  headingLevel = "h2",
  className,
}: {
  sections: GuideSectionV1[];
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  const Heading = headingLevel;

  return (
    <div className={className}>
      {sections.map((section) => (
        <section key={section.id} id={section.id} className="mb-10 last:mb-0">
          <Heading className="font-heading text-lg font-semibold text-foreground md:text-xl">
            {section.heading}
          </Heading>

          {section.body?.map((para, i) => (
            <p
              key={i}
              className="mt-3 text-sm leading-relaxed text-muted-foreground"
            >
              {para}
            </p>
          ))}

          {section.bullets?.length ? (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
              {section.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          ) : null}

          {section.table ? (
            <>
              {/* Scrolls inside its own container so a wide table never
                  makes the page or dialog scroll sideways. */}
              {/* min-w-0 is what actually keeps a wide table inside the
                  dialog: DialogContent is a grid, and grid items default
                  to min-width:auto, so this wrapper refused to shrink
                  below its table's width and pushed the dialog wider.
                  no-scrollbar then hides this container's own horizontal
                  track; sideways scrolling still works, just without the
                  rule. The dialog keeps its vertical bar as the cue that
                  there is more guide below. */}
              <div className="no-scrollbar mt-4 min-w-0 max-w-full overflow-x-auto">
                {/* Full grid rather than underlines only: these tables
                    carry three or four numeric columns, and without
                    vertical rules the eye loses which figure belongs to
                    which column part-way across a wide row. */}
                <table className="w-full border-collapse border border-border text-left">
                  {section.table.caption ? (
                    <caption className="sr-only">
                      {section.table.caption}
                    </caption>
                  ) : null}
                  <thead>
                    <tr>
                      {section.table.headers.map((h) => (
                        <th
                          key={h}
                          scope="col"
                          className="border border-border bg-muted/40 px-3 py-3 md:px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) =>
                          // First cell labels the row, so it is a th with
                          // scope="row" rather than a plain data cell.
                          ci === 0 ? (
                            <th
                              key={ci}
                              scope="row"
                              className="whitespace-nowrap border border-border px-3 py-3 text-sm font-medium text-foreground md:px-4"
                            >
                              {cell}
                            </th>
                          ) : (
                            <td
                              key={ci}
                              className="whitespace-nowrap border border-border px-3 py-3 text-sm text-muted-foreground md:px-4"
                            >
                              {cell}
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {section.table.footnote ? (
                <p className="mt-2.5 text-xs text-muted-foreground">
                  {section.table.footnote}
                </p>
              ) : null}
            </>
          ) : null}
        </section>
      ))}
    </div>
  );
}
