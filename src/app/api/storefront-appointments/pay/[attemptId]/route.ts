import { storefrontFetch } from "@/shared/api/fetch";
import { proxyStorefront } from "@/shared/api/storefront-proxy";

// Whether a booking payment has landed; confirms the booking when it has.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ attemptId: string }> },
) {
  const { attemptId } = await params;
  return proxyStorefront(() =>
    storefrontFetch(`/api/storefront-appointments/pay/${attemptId}`, {
      cache: "no-store",
    }),
  );
}
