"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker, getDefaultClassNames } from "react-day-picker";

import { cn } from "@/lib/utils";

/**
 * shadcn-style Calendar on react-day-picker v10.
 *
 * v10 renamed the classNames keys and replaced the v8 `components.IconLeft`
 * /`IconRight` pair with a single `Chevron` component taking an
 * `orientation`, so the widely-copied v8 snippet does not apply here.
 * getDefaultClassNames() is spread first so anything not overridden keeps
 * the library's own layout classes.
 */
function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const defaults = getDefaultClassNames();

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        ...defaults,
        months: cn(defaults.months, "relative flex flex-col gap-4"),
        month: cn(defaults.month, "space-y-4"),
        month_caption: cn(
          defaults.month_caption,
          "flex h-9 items-center justify-center",
        ),
        caption_label: cn(defaults.caption_label, "text-sm font-medium"),
        nav: cn(defaults.nav, "absolute inset-x-0 top-0 flex justify-between"),
        button_previous: cn(
          defaults.button_previous,
          "inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40",
        ),
        button_next: cn(
          defaults.button_next,
          "inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40",
        ),
        month_grid: cn(defaults.month_grid, "w-full border-collapse"),
        weekdays: cn(defaults.weekdays, "flex"),
        weekday: cn(
          defaults.weekday,
          "w-9 text-[0.8rem] font-normal text-muted-foreground",
        ),
        week: cn(defaults.week, "mt-2 flex w-full"),
        day: cn(defaults.day, "h-9 w-9 p-0 text-center text-sm"),
        day_button: cn(
          defaults.day_button,
          "inline-flex h-9 w-9 items-center justify-center rounded-md font-normal transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40",
        ),
        selected: cn(
          defaults.selected,
          "[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary [&>button]:hover:text-primary-foreground",
        ),
        today: cn(defaults.today, "[&>button]:font-semibold"),
        outside: cn(defaults.outside, "text-muted-foreground/50"),
        disabled: cn(defaults.disabled, "text-muted-foreground/40"),
        hidden: cn(defaults.hidden, "invisible"),
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, ...rest }) =>
          orientation === "left" ? (
            <ChevronLeft className="h-4 w-4" {...rest} />
          ) : (
            <ChevronRight className="h-4 w-4" {...rest} />
          ),
      }}
      {...props}
    />
  );
}

export { Calendar };
