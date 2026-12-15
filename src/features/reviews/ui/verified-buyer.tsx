import { PiSealCheckFill } from "react-icons/pi";
import { cn } from "@/lib/utils";

/**
 * The seal and "Verified buyer" beside a reviewer's name, as on the
 * admin's Reviews page: they wrote it from a link sent for a real order
 * or booking. The seal takes the store's colour and the words stay in the
 * text colour, so they read whatever that colour is.
 */
export function VerifiedBuyer({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-foreground",
        className,
      )}
    >
      <PiSealCheckFill aria-hidden className="size-4 shrink-0 text-primary" />
      Verified buyer
    </span>
  );
}
