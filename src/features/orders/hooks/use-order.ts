import { useQuery } from "@tanstack/react-query";
import { getStorefrontOrderById } from "../actions/orders";
import type { StorefrontOrder } from "../types/storefront-order";

// A card payment is confirmed by Paystack's webhook, which can land a few
// seconds after the customer reaches this page. Checking again on a short
// interval lets "Confirming your payment" turn into the confirmation by
// itself instead of asking them to refresh.
function isConfirmingCardPayment(order?: StorefrontOrder) {
  return (
    order?.status === "pending_payment" &&
    order?.paymentMethodType === "gateway"
  );
}

export function useStorefrontOrder(orderId?: string) {
  return useQuery({
    queryKey: ["storefront-order", orderId],
    queryFn: () => {
      if (!orderId) throw new Error("Missing orderId");
      return getStorefrontOrderById(orderId);
    },
    enabled: !!orderId,
    staleTime: 0,
    refetchInterval: (query) =>
      isConfirmingCardPayment(query.state.data) ? 4000 : false,
  });
}
