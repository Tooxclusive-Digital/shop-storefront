"use client";

import * as React from "react";
import { useWatch } from "react-hook-form";
import { ChevronRight, MapPin, Pencil, Plus } from "lucide-react";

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

interface CheckoutDeliveryDetailsProps {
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

export function CheckoutDeliveryDetails({
  form,
}: CheckoutDeliveryDetailsProps) {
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
    <div className="space-y-4">
      {hasDetails ? (
        <div className="group flex items-start gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20">
          <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
            <MapPin className="size-4.5" aria-hidden />
          </span>

          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-semibold leading-tight">
              {values.firstName} {values.lastName}
            </p>
            {needsAddress && (
              <p className="text-sm leading-snug text-muted-foreground">
                {[values.address1, values.address2, values.city, values.state]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {[values.email, values.phone].filter(Boolean).join(" · ")}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Edit delivery details"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border bg-background transition-colors hover:bg-muted"
          >
            <Pencil className="size-3.5" aria-hidden />
          </button>
        </div>
      ) : (
        /* A plain button, not the Button component: its base class carries
           shrink-0, which collapsed the two-line label to zero width
           inside a flex row — the icon and the border rendered, the text
           did not. */
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex w-full items-center gap-4 rounded-xl border border-dashed bg-card p-4 text-left transition-colors hover:border-foreground/30 hover:bg-muted/40"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted">
            <Plus className="size-4.5" aria-hidden />
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold leading-tight">
              {needsAddress ? "Add delivery address" : "Add your details"}
            </span>
            <span className="mt-0.5 block text-sm text-muted-foreground">
              {needsAddress
                ? "Where should this order go?"
                : "So we know who this order is for"}
            </span>
          </span>

          <ChevronRight
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden
          />
        </button>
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

          {/* px-1 -mx-1 rather than pr-1: a scroll container clips anything
              drawn outside its children, and a focus ring is drawn outside.
              The padding gives it room; the negative margin keeps the
              fields aligned with the rest of the dialog. */}
          <div className="-mx-1 max-h-[60vh] space-y-4 overflow-y-auto px-1 py-1">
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
    </div>
  );
}
