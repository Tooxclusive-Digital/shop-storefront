import { NextResponse } from "next/server";
import { storefrontFetch } from "@/shared/api/fetch";
import { getStorefrontErrorMessage } from "@/shared/api/storefront-error";
import type {
  ReviewRequestView,
  SubmitReviewRequestPayload,
} from "@/features/reviews/types/review-request";

/** Sends the reviews from a review link's page to the backend. */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ token: string }> },
) {
  const { token } = await ctx.params;
  const body = (await req
    .json()
    .catch(() => null)) as SubmitReviewRequestPayload | null;
  if (!body || !Array.isArray(body.reviews)) {
    return NextResponse.json({ message: "Invalid body" }, { status: 400 });
  }

  try {
    const view = await storefrontFetch<ReviewRequestView>(
      `/api/catalog/reviews/request/${encodeURIComponent(token)}`,
      {
        method: "POST",
        body: { name: body.name, reviews: body.reviews },
        revalidate: 0,
      },
    );
    return NextResponse.json(view, { status: 200 });
  } catch (err) {
    const e = err as { status?: number; statusCode?: number } | null;
    const status = e?.status ?? e?.statusCode ?? 500;
    return NextResponse.json(
      { message: getStorefrontErrorMessage(err) },
      { status: status >= 400 && status < 600 ? status : 500 },
    );
  }
}
