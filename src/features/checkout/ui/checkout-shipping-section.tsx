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
import type {
  CheckoutFormInstance,
  CheckoutShippingOption,
  PickupLocation,
} from "@/features/checkout/types/checkout";
import { useWatch } from "react-hook-form";

import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import { Loader2, Store, Truck } from "lucide-react";
import { CheckoutDeliveryDetails } from "./checkout-delivery-section";
import { useMoney } from "@/shared/hooks/use-money";

interface CheckoutShippingSectionProps {
  form: CheckoutFormInstance;
  pickupLocations: PickupLocation[];
  /** The states this store actually has pickup points in, derived from
   *  the locations themselves rather than a hardcoded country list. */
  pickupStates: string[];
  isLoadingPickupLocations: boolean;
  shippingOptions: CheckoutShippingOption[];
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
  pickupStates,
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
  // The heading and its divider announce a list, so they wait for one
  // to exist. showShippingOptions is true from the moment a state is
  // picked — including while the request is in flight and when it comes
  // back empty — which drew a rule across the card above "No shipping
  // options available for this location."
  const hasShippingOptions =
    showShippingOptions &&
    !isLoadingShippingOptions &&
    shippingOptions.length > 0;
  const isWhatsAppCheckout = paymentMethod === "whatsapp";

  return (
    <section className="rounded-xl border bg-card p-5 md:rounded-none md:border-0 md:bg-transparent md:p-0 space-y-5">
      {/* One card, per the reference: the method toggle, the address it
          applies to, and the options it produces all belong to the same
          decision. Splitting them across numbered steps made the shopper
          scroll between a choice and its consequence. */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-lg font-semibold tracking-tight">
            Delivery info details
          </h2>
          <p className="text-sm text-muted-foreground">
            {isPickup
              ? "Choose where you'd like to collect your order."
              : "Review your delivery info before proceeding."}
          </p>
        </div>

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
                      "inline-flex rounded-full bg-muted p-1",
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
                            "rounded-full px-5 py-1.5 text-sm font-medium transition-all",
                            active
                              ? "bg-background text-foreground shadow-sm ring-1 ring-black/5"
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
      </div>

      {/* The address this delivery applies to — its own summary row with
          an edit pencil, sitting above the options it determines. */}
      <CheckoutDeliveryDetails form={form} />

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
                  disabled={
                    isLoadingPickupLocations || pickupStates.length === 0
                  }
                >
                  <FormControl>
                    <SelectTrigger className="h-12 w-full bg-muted text-base">
                      <SelectValue
                        placeholder={
                          isLoadingPickupLocations
                            ? "Loading…"
                            : pickupStates.length === 0
                              ? "No pickup points available"
                              : "Select state"
                        }
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {pickupStates.map((s) => (
                      <SelectItem key={s} value={s}>
                        {prettyState(s)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
                {pickupStates.length > 0 ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Choose your state to load pickup points.
                  </p>
                ) : null}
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
                <div className="flex items-center justify-between gap-3">
                  <FormLabel className="text-base font-semibold tracking-tight">
                    Pickup points
                  </FormLabel>
                  {pickupState ? (
                    <span className="text-xs text-muted-foreground">
                      {prettyState(pickupState)}
                    </span>
                  ) : null}
                </div>

                <FormControl>
                  <div className="space-y-2">
                    {!pickupState ? (
                      <p className="py-2 text-sm text-muted-foreground">
                        Select a state to see pickup points.
                      </p>
                    ) : isLoadingPickupLocations ? (
                      <div className="flex items-center gap-2 py-3 text-sm text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" />
                        Loading pickup points…
                      </div>
                    ) : pickupLocations.length === 0 ? (
                      <p className="py-2 text-sm text-muted-foreground">
                        No pickup points available for this state.
                      </p>
                    ) : (
                      <RadioGroup
                        value={field.value}
                        onValueChange={field.onChange}
                        className={cn(
                          "gap-2",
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
                              className={cn(
                                "flex w-full cursor-pointer items-center gap-3 rounded-xl border p-4 text-left transition-colors",
                                selected
                                  ? "border-foreground/30 bg-muted/40"
                                  : "hover:border-foreground/20 hover:bg-muted/20",
                              )}
                            >
                              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                                <Store className="size-4" aria-hidden />
                              </span>

                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-semibold leading-tight">
                                  {loc.name}
                                </span>
                                <span className="mt-0.5 block text-xs text-muted-foreground">
                                  {loc.address1}
                                  {loc.address2
                                    ? `, ${loc.address2}`
                                    : ""} · {prettyState(loc.state)}
                                </span>
                                {loc.instructions ? (
                                  <span className="mt-1 block text-xs text-muted-foreground">
                                    {loc.instructions}
                                  </span>
                                ) : null}
                              </span>

                              {/* Radio last, matching the shipping option
                                  rows: the row is read left to right and
                                  the control belongs where the eye ends. */}
                              <RadioGroupItem value={loc.id} id={inputId} />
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

      {hasShippingOptions && (
        <div className="space-y-0.5 border-t pt-4">
          <h3 className="text-base font-semibold tracking-tight">
            Delivery options available
          </h3>
          <p className="text-sm text-muted-foreground">
            Choose when you want to receive your order.
          </p>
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
                  /* Listed inline, not behind a modal: the options are
                     the decision this card exists for, and a shopper
                     should see what they are choosing between without
                     opening anything. */
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className={cn(
                      "gap-2",
                      isSettingShipping && "pointer-events-none opacity-60",
                    )}
                  >
                    {shippingOptions.map((opt) => {
                      const selected = field.value === opt.id;
                      const inputId = `shipping-option-${opt.id}`;
                      const freeFrom = Number(opt.freeShippingThreshold ?? 0);
                      const basePrice = Number(opt.basePrice ?? 0);
                      return (
                        <label
                          key={opt.id}
                          htmlFor={inputId}
                          className={cn(
                            "flex w-full cursor-pointer items-center gap-3 rounded-xl border p-4 text-left transition-colors",
                            selected
                              ? "border-foreground/30 bg-muted/40"
                              : "hover:border-foreground/20 hover:bg-muted/20",
                          )}
                        >
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                            <Truck className="size-4" aria-hidden />
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold leading-tight">
                              {opt.name}
                            </span>
                            {opt.area && (
                              <span className="mt-0.5 block text-xs text-muted-foreground">
                                {opt.states[0]} · {opt.area}
                              </span>
                            )}
                            {!opt.isFree && freeFrom > 0 && (
                              <span className="mt-0.5 block text-xs text-muted-foreground">
                                Free on orders from {money(freeFrom)}
                              </span>
                            )}
                          </span>

                          <span className="shrink-0 text-right text-sm font-semibold">
                            {opt.isFree ? (
                              <>
                                <span className="block">Free</span>
                                {basePrice > 0 && (
                                  <span className="block text-xs font-normal text-muted-foreground line-through">
                                    {money(basePrice)}
                                  </span>
                                )}
                              </>
                            ) : (
                              money(opt.price)
                            )}
                          </span>

                          {/* Radio last, as in the reference: the row is
                              read left to right and the control belongs
                              where the eye finishes. */}
                          <RadioGroupItem value={opt.id} id={inputId} />
                        </label>
                      );
                    })}
                  </RadioGroup>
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
