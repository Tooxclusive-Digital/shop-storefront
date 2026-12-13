import type { StorefrontOrder } from "../types/storefront-order";
import {
  deliverySteps,
  describeDelivery,
  type OrderStep,
} from "./delivery-steps";

export type { OrderStep } from "./delivery-steps";

export type OrderDescription = {
  title: string;
  /** One line under the title saying where things stand. */
  message: string | null;
  /** Null once the order has left the normal path (cancelled, refunded,
   * paying in instalments), where a progress line would mislead. */
  steps: OrderStep[] | null;
  /** The steps come from the delivery (Packed, Out, Delivered), shown as
   * a timeline rather than the three-step line. */
  tracked: boolean;
};

export const PAID = ["paid", "awaiting_dispatch", "fulfilled", "completed"];
export const DONE = ["fulfilled", "completed"];

export function isOrderPaid(order: StorefrontOrder) {
  return PAID.includes(order.status) || Boolean(order.paidAt);
}

/**
 * What the order page leads with: one headline for the state it's in,
 * rather than a status pill the customer has to interpret. At stores
 * using Deliveries, the delivery tells the story once it's under way
 * (Packed, Out with Tunde, Delivered). Otherwise it's the order's status:
 * "Fulfilled" means handed over, collected for a pickup or dispatched for
 * a delivery.
 */
export function describeOrder(
  order: StorefrontOrder,
  money: (amount: number) => string,
): OrderDescription {
  const told = describeOrderStatus(order, money);
  if (!told.steps) return { ...told, tracked: false };

  const paid = isOrderPaid(order);
  const cash = order.paymentMethodType === "cash";
  const timeline = deliverySteps(
    {
      placedAt: order.createdAt,
      paidAt: order.paidAt,
      paid,
      cash,
      handedOver: DONE.includes(order.status),
    },
    order.delivery,
  );
  if (!timeline) return { ...told, tracked: false };

  // Paying first comes first: until it's paid, the payment headline.
  const said =
    paid || cash
      ? describeDelivery(order.delivery!, {
          owesCash: cash && !paid,
          cashDue: money(order.amountDueNowMinor / 100),
        })
      : null;
  return { ...told, ...(said ?? {}), steps: timeline, tracked: true };
}

function describeOrderStatus(
  order: StorefrontOrder,
  money: (amount: number) => string,
): Omit<OrderDescription, "tracked"> {
  const status = order.status;
  const isPickup = order.deliveryMethodType === "pickup";
  const method = order.paymentMethodType;
  const paid = isOrderPaid(order);
  const handedOver = DONE.includes(status);
  const dueNow = money(order.amountDueNowMinor / 100);
  const name = order.contact?.firstName;

  const handOver: OrderStep = {
    label: isPickup ? "Collected" : "Dispatched",
    at: order.fulfilledAt,
    done: handedOver,
  };
  const payment: OrderStep = { label: "Paid", at: order.paidAt, done: paid };
  const placed: OrderStep = {
    label: "Ordered",
    at: order.createdAt,
    done: true,
  };
  // Cash is paid at the hand-over, so that step comes first.
  const steps =
    method === "cash"
      ? [placed, handOver, payment]
      : [placed, payment, handOver];

  if (status === "cancelled" || status === "canceled") {
    return {
      title: "Order cancelled",
      message: "This order has been cancelled.",
      steps: null,
    };
  }

  if (status === "refunded") {
    return {
      title: "Order refunded",
      message:
        "This order has been refunded. Refunds can take a few working days to reach your account.",
      steps: null,
    };
  }

  if (status === "partially_refunded") {
    return {
      title: "Order partly refunded",
      message:
        "Part of this order has been refunded. Refunds can take a few working days to reach your account.",
      steps: null,
    };
  }

  if (status === "lay_buy") {
    return {
      title: "Paying in instalments",
      message: `${money(order.remainingMinor / 100)} left to pay.`,
      steps: null,
    };
  }

  if (handedOver) {
    return isPickup
      ? {
          title: "Order collected",
          message: "Thanks for shopping with us.",
          steps,
        }
      : {
          title: "Your order has been sent",
          message: "It's on its way to you.",
          steps,
        };
  }

  if (!paid) {
    if (method === "bank_transfer") {
      return (order.payment?.evidenceCount ?? 0) > 0
        ? {
            title: "We're checking your transfer",
            message:
              "We'll confirm your order as soon as your payment is verified.",
            steps,
          }
        : {
            title: "Complete your payment",
            message: `Transfer ${dueNow} to the account below to confirm your order.`,
            steps,
          };
    }

    if (method === "cash") {
      return {
        title: name ? `Thank you, ${name}!` : "Thank you for your order!",
        message: isPickup
          ? `Pay ${dueNow} in cash when you collect your order.`
          : `Pay ${dueNow} in cash when your order arrives.`,
        steps,
      };
    }

    if (method === "gateway") {
      return {
        title: "Confirming your payment",
        message: "This usually takes a few seconds.",
        steps,
      };
    }

    return { title: "Awaiting payment", message: null, steps };
  }

  return {
    title: name ? `Thank you, ${name}!` : "Thank you for your order!",
    message: isPickup
      ? "Your order is confirmed. Bring your order number when you collect it."
      : "Your order is confirmed and we're getting it ready to send.",
    steps,
  };
}
