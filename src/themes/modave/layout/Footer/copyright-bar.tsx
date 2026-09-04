/* eslint-disable @typescript-eslint/no-explicit-any */
import { PaymentMethod } from "@/config/types/footer.types";
import {
  FaCcVisa,
  FaCcMastercard,
  FaCcAmex,
  FaCcDiscover,
  FaCcPaypal,
  FaApplePay,
  FaGooglePay,
} from "react-icons/fa6";
import { MdOutlineAccountBalance } from "react-icons/md";
import { IconType } from "react-icons";
import Image from "next/image";
const VERVE_WEBP_SRC =
  "https://centa-hr.s3.amazonaws.com/019b40f4-a8f1-7b26-84d0-45069767fa8c/verve_payment_method_icon_142696.webp";

type PaymentVisual =
  | { type: "icon"; Icon: IconType }
  | { type: "image"; src: string };

const PAYMENT_VISUAL: Record<
  PaymentMethod,
  { label: string; visual: PaymentVisual }
> = {
  visa: { label: "Visa", visual: { type: "icon", Icon: FaCcVisa } },
  mastercard: {
    label: "Mastercard",
    visual: { type: "icon", Icon: FaCcMastercard },
  },
  verve: { label: "Verve", visual: { type: "image", src: VERVE_WEBP_SRC } },
  amex: { label: "American Express", visual: { type: "icon", Icon: FaCcAmex } },
  discover: { label: "Discover", visual: { type: "icon", Icon: FaCcDiscover } },
  paypal: { label: "PayPal", visual: { type: "icon", Icon: FaCcPaypal } },
  apple_pay: { label: "Apple Pay", visual: { type: "icon", Icon: FaApplePay } },
  google_pay: {
    label: "Google Pay",
    visual: { type: "icon", Icon: FaGooglePay },
  },
  bank_transfer: {
    label: "Bank Transfer",
    visual: { type: "icon", Icon: MdOutlineAccountBalance },
  },
};

interface CopyrightBarProps {
  leftText?: string;
  payments?: {
    enabled: boolean;
    methods: any;
  };
  year?: number;
  config: {
    store: {
      name: string;
    };
  };
}

export const CopyrightBar = ({
  year,
  payments,
  config,
}: CopyrightBarProps) => {
  const computedYear = year ?? new Date().getFullYear();

  const showPayments = Boolean(payments?.enabled);

  // The store's own copyright line is always shown — "leftText" used to be
  // an arbitrary per-store override (e.g. a stale "Theme Powered by Centa"
  // string stored in the DB), but the platform credit below should never
  // be store-configurable, so it's no longer sourced from leftText at all.
  // Kept as separate nodes rather than one joined string so the name can be
  // capitalised on its own — a CSS transform on the whole line would be
  // harmless today but would also catch anything added around it later.
  const storeName = config.store?.name?.trim();

  // Horizontal padding lives on the section rather than an inner container:
  // the border-t should still span the full width, and footer-two mounts
  // this as a bare sibling where the text otherwise ran to the screen edge.
  return (
    <section className="w-full px-4 py-4 text-sm text-center border-t border-secondary/20 text-secondary sm:px-6">
      <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
        {/* Copyright and the platform credit read as one line, so they stay
            grouped — justify-between previously pushed them to opposite
            ends of the bar with the payment icons stranded between. */}
        <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:gap-3">
          <p className="text-base font-bold">
            © {computedYear}
            {storeName ? <span className="capitalize"> {storeName}</span> : null}
          </p>

          <div className="flex items-center gap-1.5 text-sm text-secondary/70">
            <span>Powered by</span>
            {/* rel="noopener" because of target="_blank"; the credit is a
                genuine attribution link, so it stays followable. */}
            <a
              href="https://salescenta.com"
              target="_blank"
              rel="noopener"
              aria-label="SalesCenta — visit salescenta.com"
              className="inline-flex items-center rounded transition hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/50"
            >
              <Image
                src="/images/logo/salescenta-logo.png"
                alt="SalesCenta"
                width={90}
                height={20}
                className="h-4 w-auto object-contain opacity-80 transition hover:opacity-100"
              />
            </a>
          </div>
        </div>

        {showPayments && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {Object.entries(payments?.methods ?? {}).map(
              ([method, enabled]) => {
                if (!enabled) return null;

                const { label, visual } =
                  PAYMENT_VISUAL[method as PaymentMethod];
                if (visual.type === "icon") {
                  const Icon = visual.Icon;
                  return (
                    <Icon
                      key={method}
                      aria-label={label}
                      title={label}
                      className="w-10 h-10 opacity-80"
                    />
                  );
                }

                if (visual.type === "image") {
                  return (
                    <span
                      key={method}
                      className="relative w-12 h-12 opacity-80"
                      title={label}
                      aria-label={label}
                    >
                      <Image
                        src={visual.src}
                        alt={label}
                        fill
                        sizes="40px"
                        className="object-contain"
                      />
                    </span>
                  );
                }

                return null;
              },
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default CopyrightBar;
