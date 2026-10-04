import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrderStep } from "../helper/describe-order";
import { formatOrderTime } from "../helper/format";

/** Ordered → Paid → Collected/Dispatched, with the time each happened. */
export function OrderProgress({ steps }: { steps: OrderStep[] }) {
  const current = steps.findIndex((s) => !s.done);

  return (
    <ol aria-label="Order progress" className="grid grid-cols-3">
      {steps.map((step, i) => {
        const isCurrent = i === current;
        const next = steps[i + 1];

        return (
          <li
            key={step.label}
            aria-current={isCurrent ? "step" : undefined}
            className="min-w-0"
          >
            <div className="flex items-center">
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
              {next ? (
                <span
                  aria-hidden
                  className={cn(
                    "mx-2 h-0.5 flex-1 rounded-full",
                    next.done ? "bg-primary" : "bg-border",
                  )}
                />
              ) : null}
            </div>
            <p
              className={cn(
                "mt-2.5 text-sm font-medium",
                !step.done && !isCurrent && "text-muted-foreground",
              )}
            >
              {step.label}
              <span className="sr-only">
                {step.done ? " (done)" : isCurrent ? " (next)" : ""}
              </span>
            </p>
            {step.done && step.at ? (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatOrderTime(step.at)}
              </p>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
