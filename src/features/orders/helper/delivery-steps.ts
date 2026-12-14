import type {
  StorefrontDelivery,
  StorefrontDeliveryStep,
} from "../types/storefront-order";

/** A line under a step: a courier update, or how a delivery was confirmed. */
export type StepDetail = {
  text: string;
  at: string | null;
  place?: string | null;
};

export type OrderStep = {
  label: string;
  at: string | null;
  done: boolean;
  details?: StepDetail[];
  /** Something the shopper should know about this step, e.g. a missed
   * delivery before this attempt. */
  note?: string | null;
};

const REASON: Record<string, string> = {
  not_home: "nobody was home",
  wrong_address: "we couldn't find the address",
  refused: "the order wasn't accepted",
  unreachable: "we couldn't reach you by phone",
};

const UPDATE: Partial<Record<StorefrontDeliveryStep["step"], string>> = {
  in_transit: "In transit",
  out_for_delivery: "Out for delivery",
  returned: "On its way back to the store",
};

const last = (
  steps: StorefrontDeliveryStep[],
  step: StorefrontDeliveryStep["step"],
) => steps.filter((s) => s.step === step).at(-1) ?? null;

/** "11 Dec at 2:40 pm" */
function attemptTime(at: string) {
  const d = new Date(at);
  const day = d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
  const time = d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${day} at ${time}`;
}

/** "We tried on 11 Dec at 2:40 pm but nobody was home." */
export function missedSentence(failed: StorefrontDeliveryStep) {
  const why = failed.reason ? REASON[failed.reason] : null;
  return why
    ? `We tried on ${attemptTime(failed.at)} but ${why}.`
    : `We tried to deliver on ${attemptTime(failed.at)}.`;
}

/**
 * Whether the delivery tells the story rather than the order's status. A
 * cancelled delivery (the order changed to Pickup, say) doesn't, and nor
 * does one never started on an order the store has already handed over
 * another way.
 */
export function isTracked(
  d: StorefrontDelivery | null | undefined,
  handedOver: boolean,
): d is StorefrontDelivery {
  if (!d || d.status === "cancelled") return false;
  return d.status !== null || !handedOver;
}

type OrderFacts = {
  placedAt: string | null;
  paidAt: string | null;
  paid: boolean;
  /** Cash is paid at the door, so Paid comes last. */
  cash: boolean;
  handedOver: boolean;
};

/**
 * Ordered → Paid → Packed → Out for delivery → Delivered, from the
 * delivery's timeline (docs/deliveries/tracking.md, section 8). Shared by
 * the order page and the Track page. Null when the delivery doesn't tell
 * the story, and the order's own steps apply.
 */
export function deliverySteps(
  o: OrderFacts,
  d: StorefrontDelivery | null | undefined,
): OrderStep[] | null {
  if (!isTracked(d, o.handedOver)) return null;

  const status = d.status ?? "waiting";
  const delivered = status === "delivered";
  const events = d.steps;
  const packed = events.find((s) => s.step === "packed") ?? null;
  const outs = events.filter((s) => s.step === "out");
  const lastOut = outs.at(-1) ?? null;
  const isOut = (status === "out" || delivered) && lastOut !== null;
  const failed = last(events, "failed");
  const deliveredAt = last(events, "delivered");

  // Courier news since it went out (stage C), under the Out step.
  const updates: StepDetail[] =
    isOut && lastOut
      ? events
          .filter(
            (s) =>
              s.at >= lastOut.at &&
              (s.step in UPDATE || (s.step === "note" && Boolean(s.text))),
          )
          .map((s) => ({
            text: s.text ?? UPDATE[s.step] ?? "",
            at: s.at,
            place: s.place,
          }))
      : [];

  const carrier = d.carrier;
  const who = carrier?.name ?? lastOut?.text ?? null;
  const outLabel = !isOut
    ? "Out for delivery"
    : carrier?.kind === "courier"
      ? `Sent with ${carrier.name}`
      : `${outs.length > 1 && !delivered ? "Out for delivery again" : "Out for delivery"}${who ? ` with ${who}` : ""}`;

  const paidStep: OrderStep = { label: "Paid", at: o.paidAt, done: o.paid };
  const steps: OrderStep[] = [
    { label: "Ordered", at: o.placedAt, done: true },
    ...(o.cash ? [] : [paidStep]),
    {
      label: "Packed",
      at: packed?.at ?? null,
      done: packed !== null || status !== "waiting",
    },
    // Handed over without going out (at the shop, say): no Out step.
    ...(delivered && !lastOut
      ? []
      : [
          {
            label: outLabel,
            at: isOut ? (lastOut?.at ?? null) : null,
            done: isOut,
            details: updates,
            // Out again after a missed try: say what happened, until it's
            // delivered. While it's failed or waiting, the headline says it.
            note:
              status === "out" && failed && lastOut && failed.at < lastOut.at
                ? missedSentence(failed)
                : null,
          },
        ]),
    {
      label: "Delivered",
      at: delivered ? (deliveredAt?.at ?? null) : null,
      done: delivered,
      details:
        delivered && deliveredAt?.byCustomer
          ? [{ text: "You confirmed it", at: null }]
          : [],
    },
    ...(o.cash ? [paidStep] : []),
  ];
  return steps;
}

/**
 * The headline while a delivery is under way. Null while it's waiting to
 * be packed, where the order's own words still fit.
 */
export function describeDelivery(
  d: StorefrontDelivery,
  opts: {
    /** Cash still to pay at the door: the amount, or null to leave it
     * out (the Track page shows no amounts). */
    cashDue?: string | null;
    owesCash?: boolean;
  } = {},
): { title: string; message: string | null } | null {
  const failed = last(d.steps, "failed");
  const cash = opts.owesCash
    ? opts.cashDue
      ? ` Pay ${opts.cashDue} in cash when it arrives.`
      : " Pay in cash when it arrives."
    : "";

  switch (d.status) {
    case "delivered":
      return {
        title: "Your order has been delivered",
        message: "Thanks for shopping with us.",
      };
    case "out": {
      const carrier = d.carrier;
      const who =
        carrier?.kind === "courier"
          ? `It's with ${carrier.name}.`
          : carrier?.name
            ? `${carrier.name} is bringing it to you.`
            : "It's on its way to you.";
      return { title: "Your order is on its way", message: who + cash };
    }
    case "failed":
      return {
        title: "We couldn't deliver your order",
        message: `${failed ? `${missedSentence(failed)} ` : ""}We'll try again.`,
      };
    case "ready":
      return failed
        ? {
            title: "We'll try again soon",
            message: missedSentence(failed) + cash,
          }
        : {
            title: "Your order is packed",
            message: `It'll be on its way soon.${cash}`,
          };
    default:
      return null;
  }
}
