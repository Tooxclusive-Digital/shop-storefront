"use client";

import * as React from "react";
import { useSyncExternalStore } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";
import type { CheckoutShippingOption } from "../types/checkout";

const WIDE_QUERY = "(min-width: 768px)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(WIDE_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** Room for a centred modal; a phone gets a sheet from the bottom. */
function useIsWide() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false,
  );
}

const normalize = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// Words in an address that say nothing about where it is.
const NOISE = new Set(
  "way road rd street str close crescent avenue ave drive estate lagos state nigeria phase off the and by near opposite junction house flat block plot".split(
    " ",
  ),
);

/** Options whose name shares a place word with what the shopper typed for
 *  their address ("Ajah" finds "Ikota / VGC / Ajah / …"). Suggestions
 *  only: nothing is picked for them. */
function matchingOptions(options: CheckoutShippingOption[], hint: string) {
  const words = normalize(hint)
    .split(" ")
    .filter((w) => w.length >= 3 && !NOISE.has(w) && !/^\d+$/.test(w));
  if (!words.length) return [];
  return options.filter((o) => {
    const name = ` ${normalize(o.name)} `;
    return words.some((w) => name.includes(` ${w} `));
  });
}

type Props = {
  options: CheckoutShippingOption[];
  value: string;
  onChange: (id: string) => void;
  /** The city and street the shopper typed, to put matching options first. */
  addressHint: string;
  formatPrice: (option: CheckoutShippingOption) => string;
} & Omit<React.ComponentProps<"button">, "value" | "onChange">;

/**
 * Picks one delivery option from a long list: a city's areas, priced
 * differently. A field like the address fields above it; it opens a
 * modal with a search box and the list, a sheet from the bottom on a
 * phone. Options matching the address the shopper typed come first.
 */
export function DeliveryOptionPicker({
  options,
  value,
  onChange,
  addressHint,
  formatPrice,
  className,
  ...triggerProps
}: Props) {
  const isWide = useIsWide();
  const [open, setOpen] = React.useState(false);
  const selected = options.find((o) => o.id === value) ?? null;

  const choose = (id: string) => {
    onChange(id);
    setOpen(false);
  };

  const trigger = (
    <button
      type="button"
      aria-haspopup="listbox"
      aria-expanded={open}
      {...triggerProps}
      onClick={() => setOpen(true)}
      className={cn(
        "flex h-12 w-full items-center gap-3 rounded-md border border-input bg-muted px-3 text-left text-base transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-inset",
        className,
      )}
    >
      {selected ? (
        <>
          <span className="min-w-0 flex-1 truncate">{selected.name}</span>
          <span className="shrink-0 text-sm font-semibold">
            {formatPrice(selected)}
          </span>
        </>
      ) : (
        <span className="flex-1 text-muted-foreground">
          Choose a delivery option
        </span>
      )}
      <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
    </button>
  );

  const list = (
    <OptionList
      options={options}
      value={value}
      addressHint={addressHint}
      formatPrice={formatPrice}
      onChoose={choose}
      tall={!isWide}
    />
  );

  const title = "Choose a delivery option";
  const description =
    "Search for your area and choose the one your address is in.";

  if (isWide) {
    return (
      <>
        {trigger}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="gap-0 p-0 sm:max-w-lg">
            <DialogHeader className="px-5 pt-5 pb-3 text-left">
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription className="sr-only">
                {description}
              </DialogDescription>
            </DialogHeader>
            {list}
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <>
      {trigger}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          className="h-[85dvh] gap-0 rounded-t-2xl p-0"
        >
          <SheetHeader className="px-4 pt-4 pb-3">
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription className="sr-only">
              {description}
            </SheetDescription>
          </SheetHeader>
          {list}
        </SheetContent>
      </Sheet>
    </>
  );
}

function OptionList({
  options,
  value,
  addressHint,
  formatPrice,
  onChoose,
  tall,
}: {
  options: CheckoutShippingOption[];
  value: string;
  addressHint: string;
  formatPrice: (option: CheckoutShippingOption) => string;
  onChoose: (id: string) => void;
  tall: boolean;
}) {
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listRef = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();

  const q = normalize(query);
  const suggested = q ? [] : matchingOptions(options, addressHint);
  const rest = q
    ? options.filter((o) =>
        q.split(" ").every((w) => normalize(o.name).includes(w)),
      )
    : options.filter((o) => !suggested.includes(o));
  // One order for the keyboard: suggestions first, as they're shown.
  const visible = [...suggested, ...rest];

  React.useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, visible.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const pick = visible[active];
      if (pick) onChoose(pick.id);
    }
  };

  const row = (o: CheckoutShippingOption, index: number) => (
    <button
      key={o.id}
      type="button"
      role="option"
      aria-selected={o.id === value}
      data-index={index}
      onClick={() => onChoose(o.id)}
      onMouseMove={() => setActive(index)}
      className={cn(
        "flex w-full items-center gap-3 px-4 py-3 text-left text-sm",
        // The keyboard's place in the list. Not on a phone's sheet, where
        // a shaded first row would look already chosen.
        !tall && index === active && "bg-muted",
      )}
    >
      <span className="min-w-0 flex-1">{o.name}</span>
      <span className="shrink-0 font-semibold">{formatPrice(o)}</span>
      <Check
        className={cn(
          "size-4 shrink-0",
          o.id === value ? "text-foreground" : "invisible",
        )}
        aria-hidden
      />
    </button>
  );

  return (
    <div className={cn("flex min-h-0 flex-col", tall && "flex-1")}>
      <label className="flex items-center gap-2 border-b px-4">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          autoFocus
          type="search"
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-label="Search delivery options"
          placeholder="Search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
      </label>

      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label="Delivery options"
        className={cn("overflow-y-auto py-1", tall ? "flex-1" : "max-h-[min(60vh,32rem)]")}
      >
        {visible.length === 0 ? (
          <p className="px-4 py-6 text-sm text-muted-foreground">
            Nothing matches &ldquo;{query.trim()}&rdquo;. Try another name, or
            clear the search to see every option.
          </p>
        ) : (
          <>
            {suggested.length > 0 && (
              <>
                <GroupLabel>Matches your address</GroupLabel>
                {suggested.map((o, i) => row(o, i))}
                <GroupLabel>All options</GroupLabel>
              </>
            )}
            {rest.map((o, i) => row(o, suggested.length + i))}
          </>
        )}
      </div>
    </div>
  );
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-4 pt-3 pb-1 text-xs font-medium text-muted-foreground">
      {children}
    </p>
  );
}
