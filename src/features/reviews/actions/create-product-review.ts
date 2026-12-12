import "server-only";
import { storefrontFetch } from "@/shared/api/fetch";
import { getStorefrontErrorMessage } from "@/shared/api/storefront-error";

function getStatus(err: unknown): number {
  const e = err as { status?: number; statusCode?: number } | null;
  const s = e?.status ?? e?.statusCode;
  return typeof s === "number" && s >= 400 && s < 600 ? s : 500;
}

export type CreateReviewPayload = {
  rating: number;
  review: string;
  name: string;
  email: string;
  slug: string;
};

export async function submitProductReview(
  productId: string,
  payload: CreateReviewPayload,
) {
  if (!productId) {
    return { ok: false as const, status: 400, error: "Missing productId" };
  }

  try {
    const res = await storefrontFetch(
      `/api/catalog/reviews/storefront/${productId}`,
      {
        method: "POST",
        body: payload,
        revalidate: 0,
      },
    );
    return { ok: true as const, data: res };
  } catch (err) {
    // The backend's own words ("You've already sent a review for this…").
    return {
      ok: false as const,
      status: getStatus(err),
      error: getStorefrontErrorMessage(err),
    };
  }
}
