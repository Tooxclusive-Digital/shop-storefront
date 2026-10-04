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
};
