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

import { Loader2 } from "lucide-react";
import {
  CheckoutAddressFields,
  CheckoutPickupContactFields,
} from "./checkout-address-fields";
import { useMoney } from "@/shared/hooks/use-money";
import { useThemeAmount } from "@/themes/theme-client-context";
import { DeliveryOptionPicker } from "./delivery-option-picker";

interface CheckoutShippingSectionProps {
  form: CheckoutFormInstance;
  /** The pickup points in the chosen pickup state. */
  pickupLocations: PickupLocation[];
  allPickupLocations: PickupLocation[];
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

function pickupAddress(loc: PickupLocation) {
  return [loc.address1, loc.address2, prettyState(loc.state)]
    .filter(Boolean)
    .join(", ");
}

/** Past this many options, delivery is a searchable picker, not a list. */
const MAX_LISTED_OPTIONS = 6;

/** A choice in a bordered list: radio first, then what it is, then the
 *  price. One box with dividers rather than a card per option, and no
 *  icon per row: every row would carry the same one. */
function ChoiceRow({
  id,
  value,
  selected,
  title,
  details,
  price,
}: {
  id: string;
  value: string;
  selected: boolean;
  title: string;
  details?: React.ReactNode;
  price: React.ReactNode;
}) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex min-h-16 cursor-pointer items-center gap-3 border-t px-4 py-3 transition-colors first:border-t-0",
        selected ? "bg-muted/60" : "hover:bg-muted/30",
      )}
    >
      <RadioGroupItem value={value} id={id} className="border-foreground/40" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{title}</span>
        {details ? (
          <span className="mt-0.5 block text-sm text-muted-foreground">
            {details}
          </span>
        ) : null}
      </span>
      <span className="shrink-0 text-right text-sm font-semibold">{price}</span>
    </label>
  );
}

function Saving({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Loader2 className="size-3.5 animate-spin" aria-hidden />
      Saving…
    </span>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border px-4 py-4 text-sm text-muted-foreground">
      {children}
    </p>
  );
}

function Loading({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 rounded-lg border px-4 py-4 text-sm text-muted-foreground">
      <Loader2 className="size-4 animate-spin" aria-hidden />
      {children}
    </p>
  );
}

export function CheckoutShippingSection({
  form,
  pickupLocations,
  allPickupLocations,
  pickupStates,
  isLoadingPickupLocations,
  shippingOptions,
  isLoadingShippingOptions,
  isSettingShipping,
  isSettingPickup,
}: CheckoutShippingSectionProps) {
  const format = useMoney();
  const themeAmount = useThemeAmount();
  const money = (value: Parameters<typeof format>[0]) =>
    themeAmount(format(value));
  const deliveryMethod = useWatch({
    control: form.control,
    name: "deliveryMethod",
  });
  const stateField = useWatch({ control: form.control, name: "state" });
  // What they've typed for the street and city: the delivery picker puts
  // options naming the same place first.
  const cityField = useWatch({ control: form.control, name: "city" });
  const address1Field = useWatch({ control: form.control, name: "address1" });
  const pickupState = useWatch({ control: form.control, name: "pickupState" });

  const isPickup = deliveryMethod === "pickup";
  const isShipping = deliveryMethod === "shipping";
  // One pickup point is simply where the order will be: the controller
  // has already chosen it, so it reads as a statement, not a list of one.
  const onlyPickupPoint =
    allPickupLocations.length === 1 ? allPickupLocations[0] : null;

  return (
    <>
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight">Delivery</h2>

        <FormField
          control={form.control}
          name="deliveryMethod"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div
                  role="radiogroup"
                  aria-label="Delivery or pickup"
                  className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1"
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
                          "h-11 rounded-lg border text-sm font-medium transition-colors",
                          active
                            ? "border-foreground/20 bg-background text-foreground shadow-xs"
                            : "border-transparent text-muted-foreground hover:text-foreground",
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

        {isShipping && <CheckoutAddressFields form={form} />}

        {isPickup && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold tracking-tight">
                Pickup point
              </h3>
              <Saving show={isSettingPickup} />
            </div>

            {isLoadingPickupLocations ? (
              <Loading>Finding pickup points…</Loading>
            ) : allPickupLocations.length === 0 ? (
              <Notice>
                This store doesn&apos;t have pickup points yet. Choose Delivery
                instead.
              </Notice>
            ) : onlyPickupPoint ? (
              <div className="flex items-start gap-3 rounded-lg border border-foreground/20 bg-muted/60 px-4 py-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{onlyPickupPoint.name}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {pickupAddress(onlyPickupPoint)}
                  </p>
                  {onlyPickupPoint.instructions ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {onlyPickupPoint.instructions}
                    </p>
                  ) : null}
                </div>
                <span className="shrink-0 text-sm font-semibold">Free</span>
              </div>
            ) : (
              <>
                {/* Only asked when the points span more than one state;
                    with a single state the controller sets it. */}
                {pickupStates.length > 1 ? (
                  <FormField
                    control={form.control}
                    name="pickupState"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium">
                          State
                        </FormLabel>
                        <Select
                          value={field.value || ""}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger className="h-12 w-full bg-muted text-base">
                              <SelectValue placeholder="Choose a state" />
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
                      </FormItem>
                    )}
                  />
                ) : null}

                {pickupState ? (
                  <FormField
                    control={form.control}
                    name="pickupLocationId"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <RadioGroup
                            value={field.value ?? ""}
                            onValueChange={field.onChange}
                            aria-label="Pickup point"
                            className="gap-0 overflow-hidden rounded-lg border"
                          >
                            {pickupLocations.map((loc) => (
                              <ChoiceRow
                                key={loc.id}
                                id={`pickup-point-${loc.id}`}
                                value={loc.id}
                                selected={field.value === loc.id}
                                title={loc.name}
                                details={
                                  <>
                                    {pickupAddress(loc)}
                                    {loc.instructions ? (
                                      <span className="mt-1 block">
                                        {loc.instructions}
                                      </span>
                                    ) : null}
                                  </>
                                }
                                price="Free"
                              />
                            ))}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : null}
              </>
            )}

            <CheckoutPickupContactFields form={form} className="pt-2" />
          </div>
        )}
      </section>

      {isShipping && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight">
              Delivery method
            </h2>
            <Saving show={isSettingShipping} />
          </div>

          <FormField
            control={form.control}
            name="shippingOptionId"
            render={({ field }) => (
              <FormItem>
                {!stateField?.trim() ? (
                  <Notice>
                    Enter your address to see the delivery options.
                  </Notice>
                ) : isLoadingShippingOptions ? (
                  <Loading>Finding delivery options…</Loading>
                ) : shippingOptions.length === 0 ? (
                  <Notice>
                    There&apos;s no delivery to {stateField.trim()} yet. Check
                    the state is spelt correctly, or contact the store.
                  </Notice>
                ) : shippingOptions.length > MAX_LISTED_OPTIONS ? (
                  // A long list (a city's areas, priced differently) is a
                  // searchable picker: dozens of rows would push payment
                  // far down the page. Nothing is picked until the
                  // shopper does.
                  <FormControl>
                    <DeliveryOptionPicker
                      options={shippingOptions}
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      addressHint={`${cityField ?? ""} ${address1Field ?? ""}`}
                      formatPrice={(opt) =>
                        opt.isFree ? "Free" : money(opt.price)
                      }
                    />
                  </FormControl>
                ) : (
                  // Listed inline, not behind a modal: the options are
                  // the decision this section exists for. One option is
                  // picked for the shopper; with several they choose (see
                  // use-checkout-controller), so it says so until they do.
                  <>
                    {shippingOptions.length > 1 && !field.value ? (
                      <p className="mb-2 text-sm text-muted-foreground">
                        Choose the option for your address.
                      </p>
                    ) : null}
                    <FormControl>
                      <RadioGroup
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                        aria-label="Delivery method"
                        className="gap-0 overflow-hidden rounded-lg border"
                      >
                        {shippingOptions.map((opt) => {
                          const freeFrom = Number(
                            opt.freeShippingThreshold ?? 0,
                          );
                          const basePrice = Number(opt.basePrice ?? 0);
                          const details = [
                            opt.area ? `${opt.states[0]} · ${opt.area}` : null,
                            !opt.isFree && freeFrom > 0
                              ? `Free on orders from ${money(freeFrom)}`
                              : null,
                          ].filter(Boolean);

                          return (
                            <ChoiceRow
                              key={opt.id}
                              id={`shipping-option-${opt.id}`}
                              value={opt.id}
                              selected={field.value === opt.id}
                              title={opt.name}
                              details={
                                details.length
                                  ? details.join(" · ")
                                  : undefined
                              }
                              price={
                                opt.isFree ? (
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
                                )
                              }
                            />
                          );
                        })}
                      </RadioGroup>
                    </FormControl>
                  </>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
        </section>
      )}
    </>
  );
}
