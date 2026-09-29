import Image from "next/image";
import Link from "next/link";
import type { StorefrontConfigV1 } from "@/config/types/types";
import type { PaymentMethod } from "@/config/types/footer.types";
import { hasPolicyContent } from "@/features/policies/lib/resolve-policy-content";
import { PaymentBadge } from "@/themes/modave/layout/Footer/payment-badge";

const POLICY_LINKS = [
  { key: "refund", href: "/policies/refund-policy", label: "Refund policy" },
  { key: "privacy", href: "/policies/privacy-policy", label: "Privacy policy" },
  {
    key: "terms",
    href: "/policies/terms-of-service",
    label: "Terms of service",
  },
] as const;

export function CheckoutFooter({ config }: { config: StorefrontConfigV1 }) {
  // Built from the store's name rather than footer.bottomBar.leftText, as
  // modave's CopyrightBar does: some stores still carry stale leftText
  // (e.g. an old "Theme Powered by Centa"), and the year here is always
  // the current one rather than a "{year}" placeholder.
  const year = new Date().getFullYear();
  const storeName = config.store?.name?.trim();
  const payments = config.footer?.bottomBar?.payments;

  return (
    <footer>
      <div className="mx-auto w-full max-w-7xl px-4 py-3 md:px-10">
        <section className="flex w-full flex-col items-center justify-between gap-3 border-t border-secondary/20 py-2 text-xs md:flex-row">
          {/* Copyright and the platform credit read as one group. The
              credit is not store config: every checkout shows it. */}
          <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:gap-3">
            <p className="text-sm font-bold text-foreground">
              © {year}
              {storeName ? ` ${storeName}` : ""}. All rights reserved.
            </p>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <span>Powered by</span>
              <a
                href="https://salescenta.com"
                target="_blank"
                rel="noopener"
                aria-label="Salescenta — visit salescenta.com"
                className="inline-flex items-center rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Image
                  src="/images/logo/salescenta-logo.png"
                  alt="Salescenta"
                  width={90}
                  height={20}
                  className="h-4 w-auto object-contain opacity-80 transition hover:opacity-100"
                />
              </a>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 md:flex-row md:gap-6">
            <nav className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-muted-foreground">
              {/* Only link to pages this store actually has. The footer is
                  shared by every theme, so a hardcoded list pointed several
                  of them at policy pages that now 404 — a broken terms link
                  at the point of purchase is worse than no link. */}
              {POLICY_LINKS.filter((link) =>
                hasPolicyContent(link.key, config),
              ).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover:text-foreground hover:underline underline-offset-4"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {payments?.enabled ? (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {Object.entries(payments.methods ?? {}).map(
                  ([method, enabled]) =>
                    enabled ? (
                      <PaymentBadge
                        key={method}
                        method={method as PaymentMethod}
                      />
                    ) : null,
                )}
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </footer>
  );
}
