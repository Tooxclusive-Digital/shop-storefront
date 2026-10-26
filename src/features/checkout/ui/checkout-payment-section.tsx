/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo } from "react";
import { FormField, FormItem, FormControl } from "@/shared/ui/form";
import { cn } from "@/lib/utils";
import type { CheckoutFormInstance } from "@/features/checkout/types/checkout";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { FiLock } from "react-icons/fi";
import { useFormState, useWatch } from "react-hook-form";
import { usePaymentMethods } from "../hooks/use-payment-methods";
import { useDisplayCurrency } from "@/features/display-currency/hooks/use-display-currency";
import { CopyButton } from "@/features/orders/ui/bank-transfer-card";
import type {
  ApiBankTransfer,
  ApiCash,
  ApiGateway,
  ApiPaymentMethod,
  ApiWhatsApp,
} from "../types/payment-methods.type";
import Image from "next/image";

interface CheckoutPaymentSectionProps {
  form: CheckoutFormInstance;
  // false while a shipping option (or pickup point) hasn't been chosen yet —
  // paying before that would let an order through with no fulfillment plan.
  canProceedToPayment?: boolean;
  /** The order total, or null while it doesn't include delivery yet. */
  formattedTotal?: string | null;
}

const GATEWAY_LOGOS: Record<string, string> = {
  paystack:
    "https://centa-hr.s3.eu-west-3.amazonaws.com/companies/019b40f4-a8f1-7b26-84d0-45069767fa8c/stores/019b40f5-7fce-7d21-b580-8724aa347d2b/media/files/tmp/019fd441-7141-7621-9c95-0c99bcca0ccb-Paystack.png",
  stripe:
    "https://centa-hr.s3.eu-west-3.amazonaws.com/companies/019b40f4-a8f1-7b26-84d0-45069767fa8c/stores/019b40f5-7fce-7d21-b580-8724aa347d2b/media/files/tmp/019fd43f-c44d-7b47-be2f-05b18d4166e8-Stripe_Logo_revised_2016.svg.webp",
};

function GatewayLogo({ provider }: { provider: string }) {
  const src = GATEWAY_LOGOS[provider];
  if (!src) return null;
  return (
    <span className="relative h-6 w-20 shrink-0">
      <Image
        src={src}
        alt={`${TitleCase(provider)} logo`}
        fill
        sizes="80px"
        className="object-contain object-right"
      />
    </span>
  );
}

function TitleCase(s: string) {
  return (s ?? "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

/** One method in the list: radio first, then the name. What the method
 *  needs from the shopper opens under it, inside the same box, once it's
 *  chosen. The label wraps the row alone: inputs inside a <label> would
 *  route their clicks to the radio. */
function MethodRow(props: {
  value: string;
  selected: boolean;
  title: string;
  trailing?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const { value, selected, title, trailing, children } = props;
  const inputId = `payment-method-${value}`;

  return (
    <div className="border-t first:border-t-0">
      <label
        htmlFor={inputId}
        className={cn(
          "flex min-h-14 cursor-pointer items-center gap-3 px-4 py-3 transition-colors",
          selected ? "bg-muted/60" : "hover:bg-muted/30",
        )}
      >
        <RadioGroupItem
          value={value}
          id={inputId}
          className="border-foreground/40"
        />
        <span className="min-w-0 flex-1 text-sm font-medium">{title}</span>
        {trailing}
      </label>

      {selected && children ? (
        // pl-11 lines the text up with the method name above it, past
        // the radio.
        <div className="border-t bg-muted/60 py-3 pl-11 pr-4 text-sm">
          {children}
        </div>
      ) : null}
    </div>
  );
}

function SecureNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-muted-foreground">
      <FiLock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

// Helper: does this look like a valid selection?
function isValidPaymentValue(v: unknown) {
  if (typeof v !== "string") return false;
  if (v === "bank") return true;
  if (v === "cash") return true;
  if (v === "whatsapp") return true;
  if (v.startsWith("gateway:") && v.split(":")[1]?.trim()) return true;
  return false;
}

export function CheckoutPaymentSection({
  form,
  canProceedToPayment = true,
  formattedTotal,
}: CheckoutPaymentSectionProps) {
  const {
    data,
    isLoading: methodsLoading,
    isError: methodsError,
  } = usePaymentMethods();

  // Paying in another currency than the store's means paying SalesCenta by
  // card on Stripe — the store's own methods (Paystack, bank transfer,
  // cash, WhatsApp) all take naira, so they don't apply.
  const { active: payingIn } = useDisplayCurrency();
  const isLoading = !payingIn && methodsLoading;
  const isError = !payingIn && methodsError;

  // The "choose delivery first" warning is for a shopper who tried to pay
  // too soon — shown on arrival it read as an error before they'd done
  // anything. Every pay attempt goes through handleSubmit, which counts.
  const { submitCount } = useFormState({ control: form.control });
  const showDeliveryWarning = !canProceedToPayment && submitCount > 0;

  const deliveryMethod = useWatch({
    control: form.control,
    name: "deliveryMethod",
  });
  const isPickup = deliveryMethod === "pickup";

  const methods: ApiPaymentMethod[] = useMemo(() => {
    if (payingIn) {
      return [{ method: "gateway", provider: "stripe" } as ApiGateway];
    }
    const raw = (data as any)?.methods ?? (data as any)?.data?.methods ?? [];
    return Array.isArray(raw) ? (raw as ApiPaymentMethod[]) : [];
  }, [data, payingIn]);

  const gateways = methods.filter(
    (m): m is ApiGateway => m.method === "gateway",
  );
  const bankTransfer = methods.find(
    (m): m is ApiBankTransfer => m.method === "bank_transfer",
  );
  const cash = methods.find((m): m is ApiCash => m.method === "cash");
  const whatsapp = methods.find(
    (m): m is ApiWhatsApp => m.method === "whatsapp",
  );

  const bankDetails = bankTransfer?.bankDetails ?? null;

  // ✅ Set a default payment method once methods load
  useEffect(() => {
    if (!methods.length) return;

    const current = form.getValues("paymentMethod") as unknown;
    // Switching currency swaps the list, so a pick from the other list
    // (Paystack, or the international card) no longer counts.
    const available = new Set<string>([
      ...gateways.map((g) => `gateway:${g.provider}`),
      ...(bankTransfer ? ["bank"] : []),
      ...(cash ? ["cash"] : []),
      ...(whatsapp ? ["whatsapp"] : []),
    ]);
    if (isValidPaymentValue(current) && available.has(String(current))) return;

    const next = gateways[0]?.provider
      ? (`gateway:${gateways[0].provider}` as const)
      : bankTransfer
        ? "bank"
        : cash
          ? "cash"
          : whatsapp
            ? "whatsapp"
            : "";

    if (next)
      form.setValue("paymentMethod" as any, next as any, {
        shouldValidate: true,
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    methods.length,
    gateways.length,
    !!bankTransfer,
    !!cash,
    !!whatsapp,
    payingIn?.code,
  ]);

  return (
    <section className="space-y-4">
      {/* One list, no Online / Manual split: a shopper is choosing how to
          pay, not which category of payment, and the tabs hid half the
          choices behind the other one. */}
      <h2 className="text-lg font-semibold tracking-tight">Payment</h2>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">
          Loading payment methods…
        </p>
      ) : isError ? (
        <p className="text-sm text-destructive">
          Failed to load payment methods. Please refresh.
        </p>
      ) : methods.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No payment methods available for this store.
        </p>
      ) : (
        <FormField
          control={form.control}
          name="paymentMethod"
          render={({ field }) => {
            const val = String(field.value ?? "");

            return (
              <FormItem>
                <FormControl>
                  <RadioGroup
                    value={val}
                    onValueChange={field.onChange}
                    aria-label="Payment method"
                    className="gap-0 overflow-hidden rounded-lg border"
                  >
                    {gateways.map((g) => {
                      const value = `gateway:${g.provider}`;
                      const provider = TitleCase(g.provider);
                      const title = payingIn
                        ? "Card"
                        : g.provider === "paystack"
                          ? "Card, bank app or USSD"
                          : provider;

                      return (
                        <MethodRow
                          key={value}
                          value={value}
                          selected={val === value}
                          title={title}
                          trailing={<GatewayLogo provider={g.provider} />}
                        >
                          {/* The reassurance belongs to card payments,
                              where the hesitation is — not to a bank
                              transfer or cash. */}
                          <SecureNote>
                            {payingIn
                              ? `You pay in ${payingIn.code} by card, on Stripe's secure page.`
                              : `You finish paying on ${provider}'s secure page. Your card details never reach this store.`}
                          </SecureNote>
                        </MethodRow>
                      );
                    })}

                    {bankTransfer ? (
                      <MethodRow
                        value="bank"
                        selected={val === "bank"}
                        title="Bank transfer"
                      >
                        {bankDetails ? (
                          <div className="space-y-3">
                            <p>
                              {formattedTotal
                                ? `Transfer ${formattedTotal} after you place your order.`
                                : "Transfer the order total after you place your order."}
                            </p>
                            <dl className="space-y-2">
                              <div>
                                <dt className="text-muted-foreground">Bank</dt>
                                <dd className="font-medium">
                                  {bankDetails.bankName}
                                </dd>
                              </div>
                              <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <dt className="text-muted-foreground">
                                    Account number
                                  </dt>
                                  <dd className="text-base font-semibold tracking-wide tabular-nums">
                                    {bankDetails.accountNumber}
                                  </dd>
                                </div>
                                <CopyButton
                                  value={bankDetails.accountNumber}
                                  label="Account number"
                                />
                              </div>
                              <div>
                                <dt className="text-muted-foreground">
                                  Account name
                                </dt>
                                <dd className="font-medium">
                                  {bankDetails.accountName}
                                </dd>
                              </div>
                            </dl>
                            <p className="text-muted-foreground">
                              {bankDetails.instructions ||
                                "Use your order number as the reference. The next page has it, with these details again."}
                            </p>
                          </div>
                        ) : (
                          <p className="text-muted-foreground">
                            The bank details will be on the next page once you
                            place your order.
                          </p>
                        )}
                      </MethodRow>
                    ) : null}

                    {whatsapp ? (
                      <MethodRow
                        value="whatsapp"
                        selected={val === "whatsapp"}
                        title="WhatsApp"
                      >
                        <p className="text-muted-foreground">
                          We&apos;ll create your order and open WhatsApp so you
                          can confirm it with the seller.
                        </p>
                      </MethodRow>
                    ) : null}

                    {cash ? (
                      <MethodRow
                        value="cash"
                        selected={val === "cash"}
                        title={isPickup ? "Pay at pickup" : "Pay on delivery"}
                      >
                        <p className="text-muted-foreground">
                          {cash.note ||
                            (isPickup
                              ? "Pay when you collect your order."
                              : "Pay when your order arrives.")}
                        </p>
                      </MethodRow>
                    ) : null}
                  </RadioGroup>
                </FormControl>

                {val && !isValidPaymentValue(val) ? (
                  <p className="text-sm text-muted-foreground">
                    Selected payment method is unavailable. Please choose
                    another.
                  </p>
                ) : null}
              </FormItem>
            );
          }}
        />
      )}

      {showDeliveryWarning && (
        <p className="text-sm font-medium text-destructive">
          Choose a delivery option or pickup point above to continue.
        </p>
      )}
    </section>
  );
}
