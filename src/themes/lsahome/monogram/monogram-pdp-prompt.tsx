import Link from "next/link";
import { Check } from "lucide-react";
import {
  MONOGRAM_KIND_LABEL,
  type MonogramProductKind,
} from "./monogram-eligibility";

/**
 * The PDP's entry point to the monogram guide.
 *
 * Interim by design: the real feature is an "Add a Monogram" option inline
 * with the colour and size selectors, but that needs LSA's confirmed styles,
 * threads, sizes and returns policy. Until then, ticking the box navigates
 * to the guide rather than opening a configurator we can't yet populate.
 *
 * Presented as a checkbox because that is the shape the finished feature
 * will take — but it is deliberately a link, not an <input>: nothing is
 * persisted, and a real checkbox that silently forgets its state (or
 * navigates away on click) is worse than a control that never claimed to
 * hold state at all. The box is decorative; the whole row is the link.
 */
export function MonogramPdpPrompt({ kind }: { kind: MonogramProductKind }) {
  const noun = MONOGRAM_KIND_LABEL[kind];

  return (
    <Link
      href="/guides/monogram"
      className="group flex items-start gap-3 border border-border p-4 transition-colors hover:border-foreground/40 hover:bg-muted/50"
    >
      <span
        aria-hidden
        className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-xs border border-border bg-background text-transparent transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
      >
        <Check className="size-3" />
      </span>

      <span className="flex flex-col">
        <span className="text-sm font-semibold text-foreground">
          Add a monogram
        </span>
        <span className="mt-0.5 text-sm text-muted-foreground">
          This {noun} can be embroidered with your initials. See the styles
          and placement options.
        </span>
      </span>
    </Link>
  );
}
