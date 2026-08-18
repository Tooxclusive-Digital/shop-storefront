import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  MONOGRAM_KIND_LABEL,
  type MonogramProductKind,
} from "./monogram-eligibility";

/**
 * The PDP's entry point to the monogram guide.
 *
 * Interim by design: the real feature is an "Add a Monogram" option inline
 * with the colour and size selectors, but that needs LSA's confirmed styles,
 * threads, sizes and returns policy. Until then this links to the guide rather
 * than opening a configurator we can't yet populate — so the copy invites
 * reading, not choosing, and promises nothing about turnaround or price.
 *
 * Sits directly under the variant selector, where the eventual toggle will go.
 */
export function MonogramPdpPrompt({ kind }: { kind: MonogramProductKind }) {
  const noun = MONOGRAM_KIND_LABEL[kind];

  return (
    <Link
      href="/pages/monogram"
      className="group flex items-center justify-between gap-4 border border-border p-4 transition-colors hover:border-foreground/40 hover:bg-muted/50"
    >
      <span className="flex items-start gap-3">
        <Sparkles
          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
          aria-hidden
        />
        <span className="flex flex-col">
          <span className="text-sm font-semibold text-foreground">
            Add a monogram
          </span>
          <span className="mt-0.5 text-sm text-muted-foreground">
            This {noun} can be embroidered with your initials. See the styles
            and placement options.
          </span>
        </span>
      </span>
      <ArrowRight
        className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
        aria-hidden
      />
    </Link>
  );
}
