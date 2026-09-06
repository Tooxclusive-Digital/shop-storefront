/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FormField,
  FormItem,
  FormControl,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import { Input } from "@/shared/ui/input";
import { cn } from "@/lib/utils";
import type { CheckoutFormInstance } from "@/features/checkout/types/checkout";
import { Card, CardContent } from "@/shared/ui/card";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { FaCreditCard, FaUniversity, FaWhatsapp } from "react-icons/fa";
import { FiCopy, FiCheck } from "react-icons/fi";
import { RiBankFill } from "react-icons/ri";
import { useWatch } from "react-hook-form";
import {
  getCountryCallingCode,
  isValidPhoneNumber,
  type CountryCode,
} from "libphonenumber-js";
import { usePaymentMethods } from "../hooks/use-payment-methods";
import type {
  ApiBankTransfer,
  ApiCash,
  ApiGateway,
  ApiPaymentMethod,
  ApiWhatsApp,
} from "../types/payment-methods.type";
import Image from "next/image";
import { IoCashOutline } from "react-icons/io5";

interface CheckoutPaymentSectionProps {
  form: CheckoutFormInstance;
  // false while a shipping option (or pickup point) hasn't been chosen yet —
  // paying before that would let an order through with no fulfillment plan.
  canProceedToPayment?: boolean;
}

const GATEWAY_LOGOS: Record<string, string> = {
  paystack:
    "https://centa-hr.s3.eu-west-3.amazonaws.com/companies/019b40f4-a8f1-7b26-84d0-45069767fa8c/stores/019b40f5-7fce-7d21-b580-8724aa347d2b/media/files/tmp/019fd441-7141-7621-9c95-0c99bcca0ccb-Paystack.png",
  stripe:
    "https://centa-hr.s3.eu-west-3.amazonaws.com/companies/019b40f4-a8f1-7b26-84d0-45069767fa8c/stores/019b40f5-7fce-7d21-b580-8724aa347d2b/media/files/tmp/019fd43f-c44d-7b47-be2f-05b18d4166e8-Stripe_Logo_revised_2016.svg.webp",
};

function GatewayIcon({ provider }: { provider: string }) {
  const src = GATEWAY_LOGOS[provider];
  if (src) {
    return (
      <div className="relative w-14 h-8">
        <Image
          src={src}
          alt={`${provider} logo`}
          fill
          className="object-contain"
        />
      </div>
    );
  }
  return <FaCreditCard className="w-8 h-8" />;
}

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2 border rounded-md bg-muted/30">
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p className="text-sm font-medium truncate">{value}</p>
      </div>

      <button
        type="button"
        onClick={onCopy}
        className="inline-flex items-center gap-2 rounded-md border bg-background px-2.5 py-1.5 text-xs transition hover:bg-muted"
      >
        {copied ? (
          <FiCheck className="w-4 h-4" />
        ) : (
          <FiCopy className="w-4 h-4" />
        )}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function TitleCase(s: string) {
  return (s ?? "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function MethodCard(props: {
  value: string;
  selected: boolean;
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  const { value, selected, title, description, icon } = props;
  const inputId = `payment-method-${value}`;

  return (
    <label htmlFor={inputId} className="block cursor-pointer">
      <div
        className={cn(
          "flex items-center gap-3 rounded-md border py-1 px-3 transition",
          selected
            ? "border-primary ring-1 ring-primary bg-white"
            : "hover:border-muted-foreground/30",
        )}
      >
        <RadioGroupItem value={value} id={inputId} />

        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <p className="text-sm font-semibold whitespace-nowrap">{title}</p>
        </div>

        <div className="flex items-center justify-center w-14 h-10 shrink-0">
          {icon}
        </div>
      </div>
    </label>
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
}: CheckoutPaymentSectionProps) {
  const { data, isLoading, isError } = usePaymentMethods();

  // The shopper's own country drives phone validation. Previously
  // hardcoded to "NG", which told a customer of a Panamanian store to
  // "enter a valid Nigerian phone number" and blocked the order.
  const formCountry = useWatch({ control: form.control, name: "country" });
  const storeCountry = (formCountry || "NG") as CountryCode;

  // Shown as an example, so it has to match the country being validated
  // against — a Nigerian sample under a Panamanian rule is what made the
  // old field read as Nigeria-only even before anything was typed.
  const phonePlaceholder =
    storeCountry === "NG"
      ? "e.g. 0803 123 4567"
      : `e.g. +${getCountryCallingCode(storeCountry)} …`;

  const methods: ApiPaymentMethod[] = useMemo(() => {
    const raw = (data as any)?.methods ?? (data as any)?.data?.methods ?? [];
    return Array.isArray(raw) ? (raw as ApiPaymentMethod[]) : [];
  }, [data]);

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
    if (isValidPaymentValue(current)) return;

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
  }, [methods.length, gateways.length, !!bankTransfer, !!cash, !!whatsapp]);

  return (
    // No card chrome of its own: this renders inside the order panel, so
    // its old white background and padding nested a card in a card. And
    // no numbered step heading — the numbers belong to the left column's
    // sequence, and a "4" over here pointed at a progression that is not
    // on this side of the page.
    <section className="space-y-3">
      <h3 className="text-sm font-semibold">Choose payment method</h3>

      {isLoading ? (
        <div className="text-sm text-muted-foreground">
          Loading payment methods…
        </div>
      ) : isError ? (
        <div className="text-sm text-red-600">
          Failed to load payment methods. Please refresh.
        </div>
      ) : methods.length === 0 ? (
        <div className="text-sm text-muted-foreground">
          No payment methods available for this store.
        </div>
      ) : (
        <FormField
          control={form.control}
          name="paymentMethod"
          render={({ field }) => {
            const val = String(field.value ?? "");

            const isBank = val === "bank";
            const isCash = val === "cash";
            const isWhatsApp = val === "whatsapp";

            return (
              <FormItem>
                <FormControl>
                  <RadioGroup
                    value={val}
                    onValueChange={field.onChange}
                    className="space-y-5"
                  >
                    {/* Online — gateways */}
                    {gateways.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          Online payment
                        </p>
                        <div className="space-y-3">
                          {gateways.map((g) => {
                            const value = `gateway:${g.provider}`;
                            const selected = val === value;

                            const title = TitleCase(g.provider);
                            const description =
                              g.provider === "paystack"
                                ? "Pay with card, bank transfer, or USSD"
                                : "Pay with card or supported options";

                            return (
                              <MethodCard
                                key={value}
                                value={value}
                                selected={selected}
                                title={title}
                                description={description}
                                icon={<GatewayIcon provider={g.provider} />}
                              />
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {(bankTransfer || whatsapp || cash) && (
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Manual payment
                      </p>
                    )}

                    {/* Bank transfer */}
                    {bankTransfer ? (
                      <div className="space-y-2">
                        <MethodCard
                          value="bank"
                          selected={isBank}
                          title="Bank transfer"
                          description="Transfer directly to our bank account"
                          icon={<RiBankFill className="w-8 h-8" />}
                        />

                        {isBank && bankDetails && (
                          <Card className="border-primary/30">
                            <CardContent className="p-4 space-y-3">
                              <p className="text-sm font-semibold">
                                Bank account details
                              </p>

                              <CopyRow
                                label="Bank"
                                value={bankDetails.bankName}
                              />
                              <CopyRow
                                label="Account name"
                                value={bankDetails.accountName}
                              />
                              <CopyRow
                                label="Account number"
                                value={bankDetails.accountNumber}
                              />

                              {bankDetails.instructions ? (
                                <p className="text-xs text-muted-foreground">
                                  {bankDetails.instructions}
                                </p>
                              ) : null}

                              <p className="text-sm text-red-500">
                                Proof of payment will be required to process
                                your order.
                              </p>
                            </CardContent>
                          </Card>
                        )}

                        {isBank && !bankDetails ? (
                          <div className="text-xs text-muted-foreground">
                            Bank details are not configured for this store.
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    {/* WhatsApp */}
                    {whatsapp ? (
                      <div className="space-y-2">
                        <MethodCard
                          value="whatsapp"
                          selected={isWhatsApp}
                          title="WhatsApp"
                          description="Order via WhatsApp — pay directly with the seller"
                          icon={
                            <FaWhatsapp
                              className="w-8 h-8"
                              style={{ color: "#25d366" }}
                            />
                          }
                        />

                        {isWhatsApp && (
                          <Card className="border-primary/30">
                            <CardContent className="p-4 space-y-3">
                              <p className="text-sm font-semibold">
                                Your details
                              </p>
                              <p className="text-xs text-muted-foreground">
                                We&apos;ll create your order and open WhatsApp
                                so you can confirm with the seller.
                              </p>

                              <div className="grid grid-cols-2 gap-3">
                                <FormField
                                  control={form.control}
                                  name="firstName"
                                  render={({ field: nameField }) => (
                                    <FormItem>
                                      <FormLabel className="text-xs">
                                        First name
                                      </FormLabel>
                                      <FormControl>
                                        <Input
                                          {...nameField}
                                          value={nameField.value ?? ""}
                                          placeholder="First name"
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />

                                <FormField
                                  control={form.control}
                                  name="lastName"
                                  render={({ field: nameField }) => (
                                    <FormItem>
                                      <FormLabel className="text-xs">
                                        Last name
                                      </FormLabel>
                                      <FormControl>
                                        <Input
                                          {...nameField}
                                          value={nameField.value ?? ""}
                                          placeholder="Last name"
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </div>

                              <FormField
                                control={form.control}
                                name="phone"
                                render={({ field: phoneField }) => {
                                  const phoneVal = String(
                                    phoneField.value ?? "",
                                  );
                                  // Validated against the store's own
                                  // country, not a hardcoded "NG". A
                                  // merchant selling from Panama was
                                  // told to "enter a valid Nigerian
                                  // phone number" and could not check
                                  // out at all.
                                  //
                                  // A local number (0803…) only parses
                                  // with a country to interpret it
                                  // against; an international one
                                  // (+507…) carries its own, so both
                                  // work — and a number in any format
                                  // this cannot parse is left alone
                                  // rather than blocked, since a wrong
                                  // rejection costs an order.
                                  const showInvalid =
                                    phoneVal.trim().length > 0 &&
                                    !isValidPhoneNumber(
                                      phoneVal,
                                      storeCountry,
                                    ) &&
                                    !isValidPhoneNumber(phoneVal);

                                  return (
                                    <FormItem>
                                      <FormLabel className="text-xs">
                                        Phone number
                                      </FormLabel>
                                      <FormControl>
                                        <Input
                                          {...phoneField}
                                          value={phoneVal}
                                          placeholder={phonePlaceholder}
                                        />
                                      </FormControl>
                                      {showInvalid ? (
                                        <p className="text-xs text-destructive">
                                          Enter a valid phone number.
                                        </p>
                                      ) : (
                                        <FormMessage />
                                      )}
                                    </FormItem>
                                  );
                                }}
                              />
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    ) : null}

                    {/* Cash */}
                    {cash ? (
                      <MethodCard
                        value="cash"
                        selected={isCash}
                        title="Cash"
                        description={
                          cash.note ?? "Pay with cash on delivery/pickup."
                        }
                        icon={
                          <IoCashOutline className="w-8 h-8 text-green-600" />
                        }
                      />
                    ) : null}

                    {/* invalid */}
                    {val && !isValidPaymentValue(val) ? (
                      <div className="text-xs text-muted-foreground">
                        Selected payment method is unavailable. Please choose
                        another.
                      </div>
                    ) : null}
                  </RadioGroup>
                </FormControl>
              </FormItem>
            );
          }}
        />
      )}

      {!canProceedToPayment && (
        <p className="text-xs font-medium text-destructive">
          Select a shipping option or pickup point above to continue.
        </p>
      )}
    </section>
  );
}
