"use client";

import type { ReactNode } from "react";
import { useWatch } from "react-hook-form";
import {
  getCountryCallingCode,
  isValidPhoneNumber,
  type CountryCode,
} from "libphonenumber-js";
import { cn } from "@/lib/utils";
import { Input } from "@/shared/ui/input";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/shared/ui/form";
import type { CheckoutFormInstance } from "@/features/checkout/types/checkout";

type TextFieldName =
  | "firstName"
  | "lastName"
  | "address1"
  | "address2"
  | "city"
  | "state"
  | "postalCode";

/** One labelled field. The address used to sit behind a modal, which hid
 *  its validation errors from the page; inline, each field shows its own. */
function TextField({
  form,
  name,
  label,
  optional,
  autoComplete,
  placeholder,
  className,
}: {
  form: CheckoutFormInstance;
  name: TextFieldName;
  label: string;
  optional?: boolean;
  autoComplete?: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <FormLabel className="text-sm font-medium">
            {label}
            {optional ? (
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            ) : null}
          </FormLabel>
          <FormControl>
            <Input
              {...field}
              value={field.value ?? ""}
              autoComplete={autoComplete}
              placeholder={placeholder}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function NameFields({ form }: { form: CheckoutFormInstance }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <TextField
        form={form}
        name="firstName"
        label="First name"
        autoComplete="given-name"
      />
      <TextField
        form={form}
        name="lastName"
        label="Last name"
        autoComplete="family-name"
      />
    </div>
  );
}

function PhoneField({
  form,
  optional,
  hint,
}: {
  form: CheckoutFormInstance;
  optional?: boolean;
  hint?: ReactNode;
}) {
  const paymentMethod = useWatch({
    control: form.control,
    name: "paymentMethod",
  });
  const country = useWatch({ control: form.control, name: "country" });
  const countryCode = (country || "NG") as CountryCode;

  // Shown as an example, so it has to match the country being validated
  // against — a Nigerian sample under a Panamanian rule read as
  // Nigeria-only before anything was typed.
  const placeholder =
    countryCode === "NG"
      ? "e.g. 0803 123 4567"
      : `e.g. +${getCountryCallingCode(countryCode)} …`;

  return (
    <FormField
      control={form.control}
      name="phone"
      render={({ field }) => {
        const value = String(field.value ?? "");
        // WhatsApp checkout reaches the customer on this number, so it's
        // checked there: against the form's own country (a hardcoded "NG"
        // once told a Panamanian store's customers to enter a Nigerian
        // number), or as an international number. A format this can't
        // parse is flagged, never blocked, since a wrong rejection costs
        // an order.
        const showInvalid =
          paymentMethod === "whatsapp" &&
          value.trim().length > 0 &&
          !isValidPhoneNumber(value, countryCode) &&
          !isValidPhoneNumber(value);

        return (
          <FormItem>
            <FormLabel className="text-sm font-medium">
              Phone
              {optional ? (
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              ) : null}
            </FormLabel>
            <FormControl>
              <Input
                {...field}
                value={value}
                type="tel"
                autoComplete="tel"
                placeholder={placeholder}
              />
            </FormControl>
            {showInvalid ? (
              <p className="text-sm text-destructive">
                Enter a valid phone number.
              </p>
            ) : (
              <FormMessage />
            )}
            {hint ? (
              <p className="text-sm text-muted-foreground">{hint}</p>
            ) : null}
          </FormItem>
        );
      }}
    />
  );
}

/** The delivery address, on the page rather than behind a modal: one
 *  less step, and nothing to open before the delivery options appear. */
export function CheckoutAddressFields({
  form,
}: {
  form: CheckoutFormInstance;
}) {
  return (
    <div className="space-y-4">
      <NameFields form={form} />
      <TextField
        form={form}
        name="address1"
        label="Address"
        autoComplete="address-line1"
        placeholder="Street and house number"
      />
      <TextField
        form={form}
        name="address2"
        label="Apartment, suite, etc."
        optional
        autoComplete="address-line2"
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {/* Full width on phones, where three fields across leave each
            too narrow to read back what was typed. */}
        <TextField
          form={form}
          name="city"
          label="City"
          autoComplete="address-level2"
          className="col-span-2 sm:col-span-1"
        />
        {/* Free text, not a list: a list means a hardcoded country, and
            stores sell from more than one. The delivery options below
            follow whatever is typed here. */}
        <TextField
          form={form}
          name="state"
          label="State"
          autoComplete="address-level1"
        />
        <TextField
          form={form}
          name="postalCode"
          label="Postcode"
          optional
          autoComplete="postal-code"
        />
      </div>
      <PhoneField
        form={form}
        hint="In case the store needs to reach you about this delivery."
      />
    </div>
  );
}

/** Who collects a pickup order. */
export function CheckoutPickupContactFields({
  form,
  className,
}: {
  form: CheckoutFormInstance;
  className?: string;
}) {
  const paymentMethod = useWatch({
    control: form.control,
    name: "paymentMethod",
  });

  return (
    <div className={cn("space-y-4", className)}>
      <h3 className="text-base font-semibold tracking-tight">
        Who&apos;s collecting?
      </h3>
      <NameFields form={form} />
      {/* WhatsApp checkout reaches the customer on it, so it's required
          there; otherwise a pickup order can go without. */}
      <PhoneField form={form} optional={paymentMethod !== "whatsapp"} />
    </div>
  );
}
