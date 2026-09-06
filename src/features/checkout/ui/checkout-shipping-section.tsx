"use client";

import * as React from "react";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/shared/ui/form";
import { cn } from "@/lib/utils";
import type { CheckoutFormInstance } from "@/features/checkout/types/checkout";
import { useWatch } from "react-hook-form";

import { Card, CardContent } from "@/shared/ui/card";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import { NG_REGION_CODES } from "@/shared/constants/ng-regions";

import { Loader2 } from "lucide-react";
import { CheckoutStepHeading } from "./checkout-step-heading";
import { useMoney } from "@/shared/hooks/use-money";

type ShippingOption = {
  id: string;
  name: string;
  states: string[];
  area?: string;
  /** The API returns this as a string (stored via String(dto.price)) —
   *  typing it as a number was a lie that cost the currency symbol. */
  price: number | string;
};

interface CheckoutShippingSectionProps {
  form: CheckoutFormInstance;
  pickupLocations: Array<{
    id: string;
    name: string;
    address1: string;
    address2: string | null;
    instructions: string | null;
    state: string;
  }>;
  isLoadingPickupLocations: boolean;
  shippingOptions: ShippingOption[];
  isLoadingShippingOptions: boolean;
  isSettingShipping: boolean;
  isSettingPickup: boolean;
}

function prettyState(s: string) {
  return (s ?? "").replace(/_/g, " ");
}

export function CheckoutShippingSection({
  form,
  pickupLocations,
  isLoadingPickupLocations,
  shippingOptions,
  isLoadingShippingOptions,
  isSettingShipping,
  isSettingPickup,
}: CheckoutShippingSectionProps) {
  const money = useMoney();
  const deliveryMethod = useWatch({
    control: form.control,
    name: "deliveryMethod",
  });
  const stateField = useWatch({ control: form.control, name: "state" });
  const pickupState = useWatch({ control: form.control, name: "pickupState" });

  const [isOptionsOpen, setIsOptionsOpen] = React.useState(false);

  // Watched rather than read from the field render prop, so the summary
  // row can name the chosen option outside the FormField's scope.
  const shippingOptionId = useWatch({
    control: form.control,
    name: "shippingOptionId",
  });
  const selectedOption = shippingOptions.find(
    (opt) => opt.id === shippingOptionId,
  );

  const selectedPickupId = useWatch({
    control: form.control,
    name: "pickupLocationId",
  });
  const paymentMethod = useWatch({
    control: form.control,
    name: "paymentMethod",
  });

  const isPickup = deliveryMethod === "pickup";
  const isShipping = deliveryMethod === "shipping";
  const showShippingOptions = isShipping && !!stateField?.trim();
  // Opens the moment rates arrive after choosing "Ship to address", so
  // picking a delivery method leads straight to picking a rate rather
  // than leaving a summary row to be noticed. Only when nothing is chosen
  // yet: re-opening over a shopper who has already decided, because a
  // rate refetched, would be its own bug.
  const shouldAutoOpen =
    isShipping &&
    !isLoadingShippingOptions &&
    shippingOptions.length > 0 &&
    !shippingOptionId;

  React.useEffect(() => {
    if (shouldAutoOpen) setIsOptionsOpen(true);
  }, [shouldAutoOpen]);
  const isWhatsAppCheckout = paymentMethod === "whatsapp";

  return (
    <section className="p-4 space-y-5 bg-white md:p-6">
      <CheckoutStepHeading
        step={2}
        title="Shipping"
        action={
          <div className="flex items-center gap-3">
            {isSettingPickup || isSettingShipping ? (
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" />
                Saving…
              </span>
            ) : null}

            <FormField
              control={form.control}
              name="deliveryMethod"
              render={({ field }) => (
                <FormItem className="space-y-0">
                  <FormControl>
                    <div
                      role="radiogroup"
                      aria-label="Delivery method"
                      className={cn(
                        "inline-flex rounded-lg bg-muted p-1",
                        (isSettingPickup || isSettingShipping) &&
                          "pointer-events-none opacity-60",
                      )}
                    >
                      {(
                        [
                          { value: "shipping", label: "Delivery" },
                          { value: "pickup", label: "Pickup" },
                        ] as const
                      ).map((opt) => {
                        const active = field.value === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => field.onChange(opt.value)}
                            className={cn(
                              "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
                              active
                                ? "bg-background text-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground",
                            )}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        }
      />

      {/* A segmented toggle in the heading, not two full-width cards.
          The choice is binary and the labels are two words each — a pair
          of cards spent a whole row saying what a switch says in a
          corner, and pushed the options that actually need reading below
          the fold. */}
      {/* PICKUP FLOW */}
      {isPickup && (
        <div className="space-y-3">
          {/* pickup state */}
          <FormField
            control={form.control}
            name="pickupState"
            rules={{ required: "State is required for pickup" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pickup state</FormLabel>
                <Select
                  value={field.value || ""}
                  onValueChange={field.onChange}
                >
                  <FormControl>
                    <SelectTrigger className="h-14">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {NG_REGION_CODES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {prettyState(s)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
                <p className="mt-1 text-xs text-muted-foreground">
                  Choose your state to load pickup points.
                </p>
              </FormItem>
            )}
          />

          {/* pickup points */}
          <FormField
            control={form.control}
            name="pickupLocationId"
            rules={{ required: "Please select a pickup point" }}
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel className="text-sm">Pickup points</FormLabel>
                  {pickupState ? (
                    <span className="text-xs text-muted-foreground">
                      {prettyState(pickupState)}
                    </span>
                  ) : null}
                </div>

                <FormControl>
                  <div className="space-y-2">
                    {!pickupState ? (
                      <Card className="border-dashed">
                        <CardContent>
                          <p className="text-sm text-muted-foreground">
                            Select a state to see pickup points.
                          </p>
                        </CardContent>
                      </Card>
                    ) : isLoadingPickupLocations ? (
                      <Card className="border-dashed">
                        <CardContent className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Loading pickup points…
                        </CardContent>
                      </Card>
                    ) : pickupLocations.length === 0 ? (
                      <Card className="border-dashed">
                        <CardContent className="p-2">
                          <p className="text-sm text-muted-foreground">
                            No pickup points available for this state.
                          </p>
                        </CardContent>
                      </Card>
                    ) : (
                      <RadioGroup
                        value={field.value}
                        onValueChange={field.onChange}
                        className={cn(
                          "space-y-2",
                          isSettingPickup && "pointer-events-none opacity-60",
                        )}
                      >
                        {pickupLocations.map((loc) => {
                          const selected = field.value === loc.id;
                          const inputId = `pickup-point-${loc.id}`;
                          return (
                            <label
                              key={loc.id}
                              htmlFor={inputId}
                              className="block cursor-pointer"
                            >
                              <Card
                                className={cn(
                                  "transition",
                                  selected
                                    ? "border-primary ring-1 ring-primary"
                                    : "hover:border-muted-foreground/30",
                                )}
                              >
                                <CardContent className="flex items-start gap-2">
                                  <RadioGroupItem value={loc.id} id={inputId} />

                                  <div className="flex-1">
                                    <p className="text-xs">
                                      <span className="font-semibold">
                                        {loc.name}
                                      </span>
                                      <span className="text-muted-foreground">
                                        {" "}
                                        — {loc.address1}
                                        {loc.address2
                                          ? `, ${loc.address2}`
                                          : ""}{" "}
                                        • {prettyState(loc.state)}
                                      </span>
                                    </p>
                                    {loc.instructions ? (
                                      <p className="mt-1 text-xs text-muted-foreground">
                                        {loc.instructions}
                                      </p>
                                    ) : null}
                                  </div>
                                </CardContent>
                              </Card>
                            </label>
                          );
                        })}
                      </RadioGroup>
                    )}
                  </div>
                </FormControl>

                {/* keep validation message */}
                {pickupLocations.length > 0 ? <FormMessage /> : null}

                {selectedPickupId ? (
                  <p className="text-xs text-muted-foreground">
                    We&apos;ll prepare your order for pickup at the selected
                    location.
                  </p>
                ) : null}
              </FormItem>
            )}
          />
        </div>
      )}

      {showShippingOptions && (
        <FormField
          control={form.control}
          name="shippingOptionId"
          rules={
            isWhatsAppCheckout
              ? undefined
              : { required: "Please select a shipping option" }
          }
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm">
                Shipping option
                {isWhatsAppCheckout ? (
                  <span className="ml-1 font-normal text-muted-foreground">
                    (optional)
                  </span>
                ) : null}
              </FormLabel>
              <FormControl>
                {isLoadingShippingOptions ? (
                  <div className="flex items-center gap-2 py-3 text-sm text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading options…
                  </div>
                ) : shippingOptions.length === 0 ? (
                  <p className="py-2 text-sm text-muted-foreground">
                    No shipping options available for this location.
                  </p>
                ) : (
                  /* A summary row that opens the choices, rather than the
                     full list inline. A store with several rates pushed
                     the payment step and the pay button below the fold,
                     and the list is read once and then ignored. */
                  <div>
                    <button
                      type="button"
                      onClick={() => setIsOptionsOpen(true)}
                      disabled={isSettingShipping}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors",
                        "hover:bg-muted/40 disabled:pointer-events-none disabled:opacity-60",
                        !selectedOption && "text-muted-foreground",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        {selectedOption ? (
                          <>
                            <span className="block text-sm font-medium leading-tight text-foreground">
                              {selectedOption.name}
                            </span>
                            {selectedOption.area && (
                              <span className="block text-xs text-muted-foreground">
                                {selectedOption.states[0]} ·{" "}
                                {selectedOption.area}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-sm">
                            Choose a delivery option
                          </span>
                        )}
                      </span>

                      <span className="flex shrink-0 items-center gap-2">
                        {selectedOption && (
                          <span className="text-sm font-semibold text-foreground">
                            {money(selectedOption.price)}
                          </span>
                        )}
                        <span className="text-xs font-medium text-primary underline">
                          {selectedOption ? "Change" : "Select"}
                        </span>
                      </span>
                    </button>

                    <Dialog
                      open={isOptionsOpen}
                      onOpenChange={setIsOptionsOpen}
                    >
                      {/* Wider and height-capped: a store with ten rates
                          would otherwise run past the viewport with no way
                          to reach the ones at the bottom. */}
                      <DialogContent className="sm:max-w-xl">
                        <DialogHeader>
                          <DialogTitle>Delivery options</DialogTitle>
                          <DialogDescription>
                            Choose how you&apos;d like this order delivered.
                          </DialogDescription>
                        </DialogHeader>

                        <RadioGroup
                          value={field.value}
                          onValueChange={(value) => {
                            field.onChange(value);
                            // Closed on choose: a single-select list has
                            // nothing left to do once one is picked, and
                            // a second click to confirm is friction.
                            setIsOptionsOpen(false);
                          }}
                          // Each row is its own card rather than rows in a
                          // bordered block: at ten options a divided list
                          // reads as a wall, and the gaps give the eye
                          // somewhere to rest while scanning prices.
                          className="max-h-[60vh] gap-2 overflow-y-auto pr-1"
                        >
                          {shippingOptions.map((opt) => {
                            const selected = field.value === opt.id;
                            const inputId = `shipping-option-${opt.id}`;
                            return (
                              <label
                                key={opt.id}
                                htmlFor={inputId}
                                className={cn(
                                  "flex w-full cursor-pointer items-center gap-3 rounded-lg px-4 py-3.5 text-left transition-colors",
                                  // No ring on the selected row — the
                                  // radio already says which is chosen,
                                  // and a border on top of it is the same
                                  // information twice.
                                  selected
                                    ? "bg-primary/5"
                                    : "bg-muted/30 hover:bg-muted/60",
                                )}
                              >
                                <RadioGroupItem value={opt.id} id={inputId} />

                                <span className="min-w-0 flex-1">
                                  <span className="block text-sm font-medium leading-tight">
                                    {opt.name}
                                  </span>
                                  {opt.area && (
                                    <span className="block text-xs text-muted-foreground">
                                      {opt.states[0]} · {opt.area}
                                    </span>
                                  )}
                                </span>

                                <span
                                  className={cn(
                                    "shrink-0 text-sm font-semibold",
                                    selected
                                      ? "text-primary"
                                      : "text-foreground",
                                  )}
                                >
                                  {money(opt.price)}
                                </span>
                              </label>
                            );
                          })}
                        </RadioGroup>
                      </DialogContent>
                    </Dialog>
                  </div>
                )}
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </section>
  );
}
