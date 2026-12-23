"use client";

import Link from "next/link";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { hasPolicyContent } from "@/features/policies/lib/has-policy-content";
import { SalesCentaLogo } from "@/shared/ui/salescenta-logo";
import { payWith } from "../lib/payments";

const POLICIES = [
  { key: "refund", href: "/policies/refund-policy", label: "Refunds" },
  { key: "privacy", href: "/policies/privacy-policy", label: "Privacy" },
  { key: "terms", href: "/policies/terms-of-service", label: "Terms" },
] as const;

/** The policies this shop has written, and how it takes payment. */
export function CheckoutFooter({ config }: { config: StorefrontConfigV1 }) {
  const policies = POLICIES.filter((p) => hasPolicyContent(p.key, config));
  const methods = payWith(config.footer?.bottomBar?.payments);

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-x-8 gap-y-2 px-4 py-6 text-[15px] text-muted-foreground md:flex-row md:flex-wrap md:items-center md:px-10">
        <p>
          © {new Date().getFullYear()} {config.store?.name}
        </p>
        {methods ? <p>Pay with {methods}</p> : null}
        {policies.length ? (
          <ul className="flex flex-wrap gap-x-5">
            {policies.map((p) => (
              <li key={p.key}>
                <Link
                  href={p.href}
                  className="inline-block py-1 underline-offset-4 hover:text-foreground hover:underline"
                >
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="flex items-center gap-1.5 md:ml-auto">
          Powered by
          <a
            href="https://salescenta.com"
            target="_blank"
            rel="noopener"
            aria-label="SalesCenta, visit salescenta.com"
            className="py-1 hover:text-foreground"
          >
            <SalesCentaLogo plain className="h-3 w-auto" />
          </a>
        </p>
      </div>
    </footer>
  );
}
