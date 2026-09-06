"use client";

import * as React from "react";
import { useWatch } from "react-hook-form";
import { MapPin, Pencil } from "lucide-react";

import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/shared/ui/form";
import type { CheckoutFormInstance } from "@/features/checkout/types/checkout";
import { CheckoutStepHeading } from "./checkout-step-heading";

interface CheckoutDeliverySectionProps {
  form: CheckoutFormInstance;
}

/** The fields the modal owns — validated together when it is saved, so a
 *  half-filled address can never collapse into a summary row. */
const MODAL_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "phone",
  "address1",
  "city",
  "state",
] as const;

export function CheckoutDeliverySection({
  form,
}: CheckoutDeliverySectionProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const deliveryMethod = useWatch({
    control: form.control,
    name: "deliveryMethod",
  });
  const paymentMethod = useWatch({
    control: form.control,
    name: "paymentMethod",
  });

  const values = useWatch({ control: form.control });

  const isShipping = deliveryMethod === "shipping";
  const isWhatsAppCheckout = paymentMethod === "whatsapp";

  // WhatsApp checkout takes the arrangement off-platform, so it collects
  // a name and a way to reach the customer, not a full address.
  const needsAddress = isShipping && !isWhatsAppCheckout;

  const hasDetails = Boolean(
    values.firstName?.trim() &&
    values.lastName?.trim() &&
    (!needsAddress || (values.address1?.trim() && values.city?.trim())),
  );

  const save = async () => {
    // Only this modal's fields: validating the whole form here would
    // surface errors for a shipping option or payment method the shopper
    // has not reached yet.
    const fields = needsAddress
      ? MODAL_FIELDS
      : (["firstName", "lastName", "email", "phone"] as const);

    const valid = await form.trigger(fields as never, { shouldFocus: true });
    if (valid) setIsOpen(false);
  };

  if (!deliveryMethod) return null;

  return (
    <section className="mb-6 space-y-4 bg-white p-4 md:p-6">
      <CheckoutStepHeading
        step={3}
        title={needsAddress ? "Delivery details" : "Your details"}
        action={
          hasDetails ? (
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center gap-1.5 text-sm underline underline-offset-4"
            >
              <Pencil className="size-3.5" aria-hidden />
              Edit
            </button>
          ) : undefined
        }
      />

      {hasDetails ? (
        <div className="flex items-start gap-3 rounded-lg border p-4">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
            <MapPin className="size-4" aria-hidden />
          </span>

          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-sm font-medium">
              {values.firstName} {values.lastName}
            </p>
            {needsAddress && (
              <p className="text-sm text-muted-foreground">
                {[values.address1, values.address2, values.city, values.state]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {[values.email, values.phone].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>
      ) : (
        /* A button rather than an empty form: nothing is asked for until
           the shopper says they are ready to give it, and the step reads
           as one action instead of eight fields. */
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsOpen(true)}
          className="h-auto w-full justify-start gap-3 px-4 py-4 text-left"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
            <MapPin className="size-4" aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-medium">
              {needsAddress ? "Add delivery address" : "Add your details"}
            </span>
            <span className="block text-xs font-normal text-muted-foreground">
              {needsAddress
                ? "Where should this order go?"
                : "So we know who this order is for"}
            </span>
          </span>
        </Button>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {needsAddress ? "Delivery address" : "Your details"}
            </DialogTitle>
            <DialogDescription>
              {needsAddress
                ? "Where should we send this order?"
                : "How should we reach you about this order?"}
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
            <div className="grid gap-3 md:grid-cols-2">
              <FormField
                control={form.control}
                name="firstName"
                rules={{ required: "First name is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lastName"
                rules={{ required: "Last name is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Moved here from its own Contact step, where a single email
                field cost a screen of space. It belongs with the rest of
                the "who and where". */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input type="email" autoComplete="email" {...field} />
                  </FormControl>
                  <FormMessage />
                  <p className="mt-1 text-xs text-muted-foreground">
                    We&apos;ll send your order confirmation and receipt here.
                  </p>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              rules={{ required: "Phone is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input type="tel" autoComplete="tel" {...field} />
                  </FormControl>
                  <FormMessage />
                  <p className="mt-1 text-xs text-muted-foreground">
                    We&apos;ll use this to update you about your delivery.
                  </p>
                </FormItem>
              )}
            />

            {/* Sits under the email because that is what it opts into.
                It lost its control when the Contact block was slimmed
                down, while staying in the schema — so it was still being
                submitted, always false, with nobody able to say yes. */}
            <FormField
              control={form.control}
              name="marketingOptIn"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center gap-2 space-y-0">
                  <FormControl>
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  </FormControl>
                  <FormLabel className="text-sm font-normal">
                    Email me with news and offers
                  </FormLabel>
                </FormItem>
              )}
            />

            {needsAddress && (
              <>
                <FormField
                  control={form.control}
                  name="address1"
                  rules={{ required: "Address is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <Input autoComplete="address-line1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="address2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Apartment, suite, etc. (optional)</FormLabel>
                      <FormControl>
                        <Input autoComplete="address-line2" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-3 md:grid-cols-3">
                  <FormField
                    control={form.control}
                    name="city"
                    rules={{ required: "City is required" }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input autoComplete="address-level2" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="state"
                    rules={{ required: "State is required" }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <FormControl>
                          <Input autoComplete="address-level1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="postalCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Postal code</FormLabel>
                        <FormControl>
                          <Input autoComplete="postal-code" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            {/* type="button": inside the checkout form, a submit here
                would place the order instead of closing the modal. */}
            <Button type="button" onClick={save} className="w-full sm:w-auto">
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
