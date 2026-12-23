"use client";

import { Minus, Plus } from "lucide-react";
import { richText, writtenParts } from "../../adire/product-page/folds";
import { boldWords, heading } from "../lib/styles";

export const box =
  "min-w-0 rounded-[calc(var(--radius)*1.4)] border border-border p-[18px] text-[16px] leading-[1.5] lg:rounded-[calc(var(--radius)*1.6)] lg:p-7";

export const boxTitle = `${heading} text-[22px] leading-[1.15] lg:text-[24px]`;

/**
 * Everything written about the product: its description to read, the rest
 * under headings that open.
 */
export function Details({ parts }: { parts: ReturnType<typeof writtenParts> }) {
  if (!parts.length) return null;
  const [first, ...rest] = parts;
  // The box is called Details already, so a part of that name needs no heading.
  const plain = first.title === "Description" || first.title === "Details";
  const folded = plain ? rest : parts;

  return (
    <section className={box}>
      <h2 className={boxTitle}>Details</h2>
      {plain ? (
        <div className={`mt-2.5 max-w-[60ch] ${richText} ${boldWords}`}>
          {first.body}
        </div>
      ) : null}
      {folded.length ? (
        <div className={plain ? "mt-5" : "mt-3"}>
          {folded.map((p, i) => (
            <details
              key={`${p.title}-${i}`}
              open={!plain && i === 0}
              className="group border-t border-border"
            >
              <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 py-2.5 font-bold focus-visible:outline-2 focus-visible:outline-foreground [&::-webkit-details-marker]:hidden">
                <h3>{p.title}</h3>
                <Plus
                  className="size-4 shrink-0 group-open:hidden"
                  strokeWidth={1.8}
                  aria-hidden
                />
                <Minus
                  className="hidden size-4 shrink-0 group-open:block"
                  strokeWidth={1.8}
                  aria-hidden
                />
              </summary>
              <div className={`pb-4 ${boldWords}`}>{p.body}</div>
            </details>
          ))}
        </div>
      ) : null}
    </section>
  );
}
