import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrderStep } from "../helper/delivery-steps";
import { formatOrderTime } from "../helper/format";

/**
 * Ordered → Paid → Packed → Out for delivery → Delivered, top to bottom,
 * with courier updates under the step they belong to. Too many steps for
 * the three-across line, and a tracking timeline reads down the page.
 */
export function DeliveryTimeline({ steps }: { steps: OrderStep[] }) {
  const current = steps.findIndex((s) => !s.done);

  return (
    <ol aria-label="Delivery progress">
      {steps.map((step, i) => {
        const isCurrent = i === current;
        const next = steps[i + 1];

        return (
          <li
            key={step.label}
            aria-current={isCurrent ? "step" : undefined}
            className="relative flex gap-4 pb-6 last:pb-0"
          >
            {next ? (
              <span
                aria-hidden
                className={cn(
                  "absolute top-8 bottom-2 left-[11px] w-0.5 rounded-full",
                  next.done ? "bg-primary" : "bg-border",
                )}
              />
            ) : null}
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full",
                step.done
                  ? "bg-primary text-white"
                  : isCurrent
                    ? "border-2 border-primary bg-background"
                    : "border-2 border-border bg-background",
              )}
            >
              {step.done ? (
                <Check className="size-3.5" strokeWidth={3} aria-hidden />
              ) : null}
            </span>

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <p
                  className={cn(
                    "text-sm font-medium",
                    !step.done && !isCurrent && "text-muted-foreground",
                  )}
                >
                  {step.label}
                  <span className="sr-only">
                    {step.done ? " (done)" : isCurrent ? " (next)" : ""}
                  </span>
                </p>
                {step.done && step.at ? (
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {formatOrderTime(step.at)}
                  </p>
                ) : null}
              </div>

              {step.note ? (
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {step.note}
                </p>
              ) : null}

              {step.details?.length ? (
                <ul className="mt-1.5 space-y-1">
                  {step.details.map((d, j) => (
                    <li
                      key={`${j}-${d.text}`}
                      className="text-sm text-muted-foreground"
                    >
                      {d.text}
                      {d.place ? `, ${d.place}` : null}
                      {d.at ? (
                        <span className="tabular-nums">
                          {" · "}
                          {formatOrderTime(d.at)}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
