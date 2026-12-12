import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { storefrontFetchSafe } from "@/shared/api/fetch";
import type { ReviewRequestView } from "@/features/reviews/types/review-request";
import { ReviewRequestClient } from "@/features/reviews/ui/review-request-client";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();
  const meta = await buildMetadata({
    globalSeo: config.seo,
    pageSeo: { title: "Leave a review" },
  });
  // A private link: never in search results.
  return { ...meta, robots: { index: false, follow: false } };
}

/**
 * The page a review request links to (by email, or copied by the store).
 * The token is the customer's: it shows what they bought and takes a
 * star rating for each, posted as a verified review.
 */
export default async function ReviewRequestPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const result = await storefrontFetchSafe<ReviewRequestView>(
    `/api/catalog/reviews/request/${encodeURIComponent(token)}`,
  );

  if (!result.ok) {
    if (result.statusCode === 404) notFound();
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="space-y-2 text-center">
          <p className="text-lg font-semibold">This link isn’t working</p>
          <p className="text-sm text-muted-foreground">
            Please try again in a moment.
          </p>
        </div>
      </div>
    );
  }

  return <ReviewRequestClient token={token} initial={result.data} />;
}
