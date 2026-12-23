import type { PaymentMethod } from "@/config/types/footer.types";

const PAYMENT: Record<PaymentMethod, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  verve: "Verve",
  amex: "American Express",
  discover: "Discover",
  paypal: "PayPal",
  apple_pay: "Apple Pay",
  google_pay: "Google Pay",
  bank_transfer: "bank transfer",
};

const list = (words: string[]) =>
  words.length > 1
    ? `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`
    : words[0];

/** "Visa, Mastercard and bank transfer", or null when the shop shows none. */
export function payWith(
  payments?: {
    enabled?: boolean;
    methods?: Partial<Record<PaymentMethod, boolean>>;
  } | null,
) {
  if (!payments?.enabled) return null;
  const methods = (Object.keys(PAYMENT) as PaymentMethod[])
    .filter((m) => payments.methods?.[m])
    .map((m) => PAYMENT[m]);
  return methods.length ? list(methods) : null;
}
