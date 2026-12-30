// Mirrors the backend's StorefrontOrderView — the whitelist the public
// order endpoint returns (backend: storefront-order-view.ts).

export type StorefrontOrderAddress = {
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  address1: string | null;
  address2: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
};

export type StorefrontPickupLocation = {
  name: string;
  address1: string | null;
  address2: string | null;
  state: string | null;
  instructions: string | null;
};

export type StorefrontOrderItem = {
  id: string;
  productId?: string | null;
  serviceId?: string | null;
  name: string;
  variantTitle: string | null;
  quantity: number;
  unitPrice: string | null;
  lineTotal: string | null;
  imageUrl: string | null;
};

export type StorefrontOrderPayment = {
  id: string;
  method: string | null;
  status: string | null;
  provider: string | null;
  amountMinor: number;
  currency: string | null;
  createdAt: string | null;
  evidenceCount: number;
};

/** A step of a delivery, as the backend's ShopperStep. */
export type StorefrontDeliveryStep = {
  step:
    | "packed"
    | "out"
    | "in_transit"
    | "out_for_delivery"
    | "delivered"
    | "failed"
    | "returned"
    | "note";
  at: string;
  /** Out: who carries it. A courier update: its own words. */
  text: string | null;
  place: string | null;
  /** Failed: why. */
  reason: string | null;
  /** Delivered: the shopper confirmed it themselves. */
  byCustomer: boolean;
};

/** Who has the order now: the rider's first name, or the courier. */
export type StorefrontDeliveryCarrier =
  | { kind: "rider"; name: string | null }
  | { kind: "courier"; name: string; ref: string | null };

/** The delivery block on the order and the Track page (backend:
 * delivery-tracking.service.ts). Null where the store doesn't use
 * Deliveries or the order isn't for delivery. */
export type StorefrontDelivery = {
  /** Shown 7KQ4-M9XP. */
  trackingCode: string | null;
  /** waiting, ready, out, delivered, failed or cancelled; null before the
   * store starts the delivery. */
  status: string | null;
  carrier: StorefrontDeliveryCarrier | null;
  steps: StorefrontDeliveryStep[];
  /** "I've got it": out, and the store isn't waiting on a code. */
  canConfirm: boolean;
};

/** GET /storefront/track/:code. Anyone with the number can open it, so no
 * amounts, contact details, street or name. */
export type TrackedOrder = {
  orderNumber: string;
  status: string;
  placedAt: string | null;
  paidAt: string | null;
  paymentMethodType: string | null;
  /** City and state only. */
  area: string | null;
  items: {
    name: string;
    detail: string | null;
    quantity: number;
    imageUrl: string | null;
  }[];
  delivery: StorefrontDelivery;
};

export type StorefrontOrder = {
  id: string;
  orderNumber: string;
  status: string;
  currency: string;
  createdAt: string | null;
  paidAt: string | null;
  fulfilledAt: string | null;
  deliveryMethodType: string | null;
  shippingMethodLabel: string | null;
  shippingAddress: StorefrontOrderAddress | null;
  pickupLocation: StorefrontPickupLocation | null;
  contact: { firstName: string | null; email: string | null };
  paymentMethodType: string | null;
  paymentProvider: string | null;
  subtotal: string;
  discountTotal: string;
  taxTotal: string;
  shippingTotal: string;
  total: string;
  taxIncluded: boolean;
  items: StorefrontOrderItem[];
  payment: StorefrontOrderPayment | null;
  alreadyPaidMinor: number;
  remainingMinor: number;
  amountDueNowMinor: number;
  delivery?: StorefrontDelivery | null;
};
