import type { Metadata } from "next";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { notFound } from "next/navigation";
import {
  resolvePolicyContent,
  hasPolicyContent,
} from "@/features/policies/lib/resolve-policy-content";
import { CookieChoices } from "@/features/integrations/ui/cookie-choices";
import { PolicyPage } from "@/features/policies/ui/policy-page-client";

// Title and description come from the store's own config rather than a
// hardcoded "| LSA HOME" — these routes are shared by every tenant.
export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();
  const doc = resolvePolicyContent("privacy", config);
  const siteName = config.store?.name ?? "";

  return {
    title: siteName ? `${doc.title} | ${siteName}` : doc.title,
    description:
      doc.description ??
      `${doc.title} for ${siteName || "our store"}.`,
  };
}

export default async function Page() {
  const config = await getStorefrontConfig();

  // A store that has not configured its own legal copy gets a 404 rather
  // than the shared default with another company's details, or with
  // unresolved {{placeholders}}, printed on its legal page.
  if (!hasPolicyContent("privacy", config)) notFound();

  return (
    <PolicyPage document={resolvePolicyContent("privacy", config)}>
      <CookieChoices />
    </PolicyPage>
  );
}
