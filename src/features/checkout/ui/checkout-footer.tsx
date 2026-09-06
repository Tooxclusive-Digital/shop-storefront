import Link from "next/link";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { hasPolicyContent } from "@/features/policies/lib/resolve-policy-content";
import { PaymentFooterBar } from "@/themes/modave/layout/Footer/payment-footer-bar";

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
  return (
    <footer>
      <div className="mx-auto w-[95%] max-w-7xl py-4">
        <nav className="flex flex-wrap justify-center mb-2 text-xs gap-x-6 gap-y-1 text-muted-foreground">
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

        <PaymentFooterBar
          payments={config.footer?.bottomBar?.payments}
          config={config}
        />
      </div>
    </footer>
  );
}
