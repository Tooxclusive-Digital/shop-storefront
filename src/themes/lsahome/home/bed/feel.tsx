import { cn } from "@/lib/utils";

/** A ball resting on the mattress: the deeper it sits, the softer it is. */
export function Feel({
  sink,
  label,
  className,
}: {
  sink: number;
  label: string;
  className?: string;
}) {
  const dip = 14 + 64 * Math.min(1, Math.max(0, sink));
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 -8 520 90"
      className={cn("block h-auto w-full", className)}
      fill="none"
    >
      <path
        d={`M2 14H120C180 14 200 ${dip} 260 ${dip}S340 14 400 14H518`}
        stroke="var(--tape)"
        strokeWidth="2.5"
      />
      <circle
        cx="260"
        cy={dip - 20}
        r="18"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}
