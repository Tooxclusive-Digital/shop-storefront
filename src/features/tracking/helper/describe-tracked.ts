import { DONE, PAID } from "@/features/orders/helper/describe-order";
import {
  deliverySteps,
  describeDelivery,
  type OrderStep,
} from "@/features/orders/helper/delivery-steps";
import type { TrackedOrder } from "@/features/orders/types/storefront-order";

const ENDED: Record<string, { title: string; message: string }> = {
  cancelled: {
    title: "Order cancelled",
    message: "This order has been cancelled.",
  },
  canceled: {
    title: "Order cancelled",
    message: "This order has been cancelled.",
  },
  refunded: {
    title: "Order refunded",
    message: "This order has been refunded.",
  },
};

/**
 * The Track page's headline and steps. Like the order page's, but with
 * no amounts: anyone holding the number can open it.
 */
export function describeTracked(order: TrackedOrder): {
  title: string;
  message: string | null;
  steps: OrderStep[] | null;
  tracked: boolean;
} {
  const ended = ENDED[order.status];
  if (ended) return { ...ended, steps: null, tracked: false };

  const paid = PAID.includes(order.status) || Boolean(order.paidAt);
  const cash = order.paymentMethodType === "cash";
  const handedOver = DONE.includes(order.status);
  const timeline = deliverySteps(
    {
      placedAt: order.placedAt,
      paidAt: order.paidAt,
      paid,
      cash,
      handedOver,
    },
    order.delivery,
  );

  const said =
    timeline && (paid || cash)
      ? describeDelivery(order.delivery, { owesCash: cash && !paid })
      : null;
  const fallback = handedOver
    ? { title: "Your order has been sent", message: "It's on its way to you." }
    : paid || cash
      ? {
          title: "Order confirmed",
          message: "We're getting it ready to send.",
        }
      : {
          title: "Waiting for payment",
          message: "We'll pack it once it's paid.",
        };

  const placed: OrderStep = {
    label: "Ordered",
    at: order.placedAt,
    done: true,
  };
  const payment: OrderStep = { label: "Paid", at: order.paidAt, done: paid };
  const sent: OrderStep = { label: "Dispatched", at: null, done: handedOver };

  return {
    ...(said ?? fallback),
    steps:
      timeline ?? (cash ? [placed, sent, payment] : [placed, payment, sent]),
    tracked: Boolean(timeline),
  };
}
