"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** A discount code with a Copy button: the whole box copies it. */
export function CodeToCopy({
  code,
  onCopy,
  small,
  className,
}: {
  code: string;
  onCopy?: () => void;
  small?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <button
      type="button"
      aria-label={`Copy the code ${code}`}
      onClick={() => {
        onCopy?.();
        navigator.clipboard
          ?.writeText(code)
          .then(() => setCopied(true))
          .catch(() => {
            // No clipboard (an old browser, an insecure page): the code
            // is on screen to type.
          });
      }}
      className={cn(
        "flex w-full items-center justify-between gap-3 rounded-xs border border-dashed border-foreground/30 text-left text-foreground transition-colors hover:border-foreground/60",
        small ? "px-3 py-2" : "px-4 py-3",
        className,
      )}
    >
      <span
        className={cn(
          "font-mono font-semibold tracking-wider",
          small ? "text-sm" : "text-base",
        )}
      >
        {code}
      </span>
      <span className="text-xs font-semibold underline underline-offset-2">
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}
