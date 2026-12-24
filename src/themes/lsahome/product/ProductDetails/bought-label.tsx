import { formatBoughtBy } from "@/features/reviews/ui/bought-by";
import { cn } from "@/lib/utils";

/** The weave: threads across and down, a shade either way. */
const WEAVE =
  "repeating-linear-gradient(0deg, rgb(255 255 255 / .07) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgb(0 0 0 / .16) 0 1px, transparent 1px 3px)";

/**
 * A label sewn into the side of a towel: dark cloth, gold thread and a
 * stitch along each end. Clay for the plain facts on the compare page.
 */
export function WovenLabel({
  children,
  tone = "green",
  className,
}: {
  children: React.ReactNode;
  tone?: "green" | "clay";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex min-h-9.5 items-center px-6 py-1.5 text-[15px] font-semibold whitespace-nowrap shadow-[0_2px_5px_rgb(13_46_33/.22)]",
        "before:absolute before:inset-y-0.75 before:left-2.25 before:border-l-[1.6px] before:border-dashed before:border-current before:opacity-75 before:content-['']",
        "after:absolute after:inset-y-0.75 after:right-2.25 after:border-l-[1.6px] after:border-dashed after:border-current after:opacity-75 after:content-['']",
        tone === "green"
          ? "bg-[#0F4B43] text-[#EBD3A2]"
          : "bg-[#DDC1B2] text-foreground",
        className,
      )}
      style={{ backgroundImage: WEAVE }}
    >
      {children}
    </span>
  );
}

/** "Bought by 120+ customers". The shop sends no count below its minimum. */
export function BoughtLabel({
  count,
  tone,
  small,
}: {
  count?: number | null;
  tone?: "green" | "clay";
  small?: boolean;
}) {
  if (!count || count <= 0) return null;
  return (
    <WovenLabel tone={tone} className={small ? "min-h-7.5 px-5 py-1 text-[13px]" : undefined}>
      Bought by {formatBoughtBy(count)} customers
    </WovenLabel>
  );
}

/** The same label at its full length, hanging from the edge above it. */
export function HangingLabel({
  count,
  className,
}: {
  count?: number | null;
  className?: string;
}) {
  if (!count || count <= 0) return null;
  return (
    <div
      className={cn(
        "flex items-center justify-center bg-[#0F4B43] text-[#EBD3A2] shadow-[0_10px_20px_-6px_rgb(13_46_33/.36)]",
        "after:absolute after:inset-x-2 after:bottom-3 after:border-t-2 after:border-dashed after:border-current after:opacity-70 after:content-['']",
        className,
      )}
      style={{
        backgroundImage: `linear-gradient(rgb(0 0 0 / .34), transparent 16px), ${WEAVE}`,
      }}
    >
      <p className="rotate-180 text-[13.5px] leading-[1.1] font-semibold whitespace-nowrap [writing-mode:vertical-rl]">
        Bought by
        <b className="mr-1.5 block font-heading text-[clamp(27px,2.5vw,38px)] leading-none font-semibold lining-nums">
          {formatBoughtBy(count)} customers
        </b>
      </p>
    </div>
  );
}
