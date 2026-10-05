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
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { FaCreditCard, FaWhatsapp } from "react-icons/fa";
import { FiCopy, FiCheck, FiLock } from "react-icons/fi";
import { RiBankFill } from "react-icons/ri";
import { useFormState, useWatch } from "react-hook-form";
import {
  getCountryCallingCode,
  isValidPhoneNumber,
  type CountryCode,
} from "libphonenumber-js";
import { usePaymentMethods } from "../hooks/use-payment-methods";
import { useDisplayCurrency } from "@/features/display-currency/hooks/use-display-currency";
import type {
  ApiBankTransfer,
  ApiCash,
  ApiGateway,
  ApiPaymentMethod,
  ApiWhatsApp,
} from "../types/payment-methods.type";
import Image from "next/image";
import Link from "next/link";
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
      <div className="relative size-10">
        <Image
          src={src}
          alt={`${provider} logo`}
          fill
          className="object-contain"
        />
      </div>
    );
  }
  return <FaCreditCard className="size-4" aria-hidden />;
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
    <div className="flex items-center justify-between gap-3 rounded-lg border bg-background px-3 py-2">
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="truncate text-sm font-medium tabular-nums">{value}</p>
      </div>

      <button
        type="button"
        onClick={onCopy}
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition",
          copied
            ? "border-transparent bg-foreground text-background"
            : "bg-background hover:bg-muted",
        )}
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
  description?: string;
  icon: React.ReactNode;
  /** Gateway rows render the brand mark on its own — no circle, no
   *  background. A Paystack or Stripe logo is already a finished mark
   *  and dressing it in a badge makes it look like a generic icon. */
  plainIcon?: boolean;
  /** Rendered inside the card's border, under a divider, when selected. */
  children?: React.ReactNode;
}) {
  const { value, selected, title, description, icon, plainIcon, children } =
    props;
  const inputId = `payment-method-${value}`;

  // The border lives on an outer div rather than on the label, so an
  // expanded panel (bank details, the WhatsApp fields) sits inside the
  // same box as the row that opened it. The label stays wrapped around
  // the row alone — putting inputs inside a <label> would route their
  // clicks to the radio and make the fields unfocusable.
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border transition-colors",
        selected
          ? "border-foreground/30 bg-muted/40"
          : "hover:border-foreground/20 hover:bg-muted/20",
      )}
    >
      <label
        htmlFor={inputId}
        className="flex w-full cursor-pointer items-center gap-3 p-4 text-left"
      >
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center",
            // Online gateways only: the brand mark stands on its own,
            // with no circle and no background. Every other method uses
            // a generic glyph, which needs the filled circle to read as
            // an icon rather than a stray symbol.
            !plainIcon &&
              "overflow-hidden rounded-full bg-foreground text-background",
          )}
        >
          {icon}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold leading-tight">
            {title}
          </span>
          {description ? (
            <span className="mt-0.5 block truncate text-xs text-muted-foreground">
              {description}
            </span>
          ) : null}
        </span>

        <RadioGroupItem value={value} id={inputId} />
      </label>

      {/* Divider rather than a nested border: the panel is part of this
          card, not a second card stacked under it. */}
      {children ? (
        <div className="border-t border-foreground/10 p-4">{children}</div>
      ) : null}
    </div>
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

  const hasOnline = gateways.length > 0;
  const hasManual = !!(bankTransfer || cash || whatsapp);
  // Only worth a toggle when both sides exist; a store with one kind of
  // payment gets the plain list rather than a tab bar with one tab.
  const showTabs = hasOnline && hasManual;

  const selected = String(form.watch("paymentMethod") ?? "");
  const selectedGroup: "online" | "manual" = selected.startsWith("gateway:")
    ? "online"
    : "manual";

  // Local, not a form field: the tab is a view of the list, so browsing
  // the other group must not clear a payment method the shopper already
  // picked. It follows the selection when that changes elsewhere (the
  // default-selection effect below), and otherwise stays where they put it.
  const [tab, setTab] = useState<"online" | "manual">(selectedGroup);
  useEffect(() => {
    setTab(selectedGroup);
  }, [selectedGroup]);

  const activeTab: "online" | "manual" = showTabs
    ? tab
    : hasOnline
      ? "online"
      : "manual";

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
    // Card chrome matching Contact and Delivery info details — three
    // peers in one column. Still no step number: two sections did not
    // need numbering and three do not either, and bank transfer and
    // WhatsApp expand inline rather than gating what comes next.
    <section className="rounded-xl border bg-card p-5 md:rounded-none md:border-0 md:bg-transparent md:p-0 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-lg font-semibold tracking-tight">Payment</h2>
          <p className="text-sm text-muted-foreground">
            All transactions are secure and encrypted.
          </p>
        </div>

        {/* Same pill as the Delivery/Pickup toggle one card up — the two
            choices look like the same kind of choice because they are. */}
        {showTabs && (
          <div
            role="tablist"
            aria-label="Payment type"
            className="inline-flex rounded-full bg-muted p-1"
          >
            {(
              [
                { value: "online", label: "Online" },
                { value: "manual", label: "Manual" },
              ] as const
            ).map((opt) => {
              const active = activeTab === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(opt.value)}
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
        )}
      </div>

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
                    // space-y-3 throughout: the old space-y-5 was sized
                    // for the gap between the Online and Manual group
                    // headings. With the tabs only one group renders at
                    // a time, so that 5 fell between manual's three
                    // method rows — which are siblings here — while
                    // online's single wrapper spaced its own at 3.
                    className="space-y-3"
                  >
                    {/* Online — gateways */}
                    {hasOnline && activeTab === "online" && (
                      <div className="space-y-3">
                        {!showTabs && (
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Online payment
                          </p>
                        )}
                        {gateways.map((g) => {
                          const value = `gateway:${g.provider}`;
                          const selected = val === value;

                          const title = payingIn
                            ? "Card"
                            : TitleCase(g.provider);
                          const description = payingIn
                            ? `Pay ${payingIn.code} by card, securely through Stripe`
                            : g.provider === "paystack"
                              ? "Card, bank transfer, or USSD"
                              : "Card and supported options";

                          return (
                            <MethodCard
                              key={value}
                              value={value}
                              selected={selected}
                              title={title}
                              description={description}
                              plainIcon
                              icon={<GatewayIcon provider={g.provider} />}
                            />
                          );
                        })}
                      </div>
                    )}

                    {/* Manual — mirrors the online group exactly: one
                        wrapper holding a flat list of cards. Previously
                        each method was its own child of the RadioGroup,
                        so its space-y fell between them while online's
                        single wrapper absorbed its own spacing — the two
                        groups ended up on different rhythms. */}
                    {hasManual && activeTab === "manual" && (
                      <div className="space-y-3">
                        {!showTabs && (
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Manual payment
                          </p>
                        )}

                        {bankTransfer ? (
                          <MethodCard
                            value="bank"
                            selected={isBank}
                            title="Bank transfer"
                            description="Transfer to our account"
                            icon={<RiBankFill className="size-4" aria-hidden />}
                          >
                            {isBank && bankDetails ? (
                              <div className="space-y-3">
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

                                <p className="text-xs text-muted-foreground">
                                  Proof of payment will be required to process
                                  your order.
                                </p>
                              </div>
                            ) : isBank ? (
                              <p className="text-xs text-muted-foreground">
                                Bank details are not configured for this store.
                              </p>
                            ) : null}
                          </MethodCard>
                        ) : null}

                        {whatsapp ? (
                          <MethodCard
                            value="whatsapp"
                            selected={isWhatsApp}
                            title="WhatsApp"
                            description="Confirm with the seller directly"
                            icon={<FaWhatsapp className="size-4" aria-hidden />}
                          >
                            {isWhatsApp ? (
                              <div className="space-y-3">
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
                              </div>
                            ) : null}
                          </MethodCard>
                        ) : null}

                        {cash ? (
                          <MethodCard
                            value="cash"
                            selected={isCash}
                            title="Cash"
                            description={
                              cash.note ?? "Pay on delivery or pickup"
                            }
                            icon={
                              <IoCashOutline className="size-4" aria-hidden />
                            }
                          />
                        ) : null}
                      </div>
                    )}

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

      {showDeliveryWarning && (
        <p className="text-xs font-medium text-destructive">
          Select a shipping option or pickup point above to continue.
        </p>
      )}

      {/* The reassurance and the consent line read as one small note, so
          they sit together under the methods rather than the consent
          being its own form section a divider and 64px away. */}
      <div className="space-y-1.5">
        {/* Placed under the methods rather than in the heading: it
            reassures at the moment of choosing, which is where the
            hesitation is. */}
        {!isLoading && !isError && methods.length > 0 ? (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <FiLock className="size-3.5 shrink-0" />
            Your payment information is encrypted and never stored by this
            store.
          </p>
        ) : null}

        {/* Kept unconditional: a consent line is a legal requirement at
            checkout, not decoration, so it must not disappear for a store
            that has not configured its policy pages. Those pages 404 for
            such a store, which is a content gap to close per store rather
            than a reason to drop the consent notice. */}
        <p className="text-xs text-muted-foreground">
          By continuing, you agree to our{" "}
          <Link href="/policies/terms-of-service" className="underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/policies/privacy-policy" className="underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
