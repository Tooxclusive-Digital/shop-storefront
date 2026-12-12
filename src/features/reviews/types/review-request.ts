/** A review link's page: what was bought or booked, and any reviews so far. */
export type ReviewRequestView = {
  storeName: string;
  kind: "order" | "appointment";
  /** The order number, or the service booked. */
  reference: string;
  date: string | null;
  /** Shown with their reviews; editable. */
  name: string;
  expired: boolean;
  items: {
    productId: string | null;
    serviceId: string | null;
    name: string;
    imageUrl: string | null;
    review: { rating: number; review: string } | null;
  }[];
};

export type SubmitReviewRequestPayload = {
  name: string;
  reviews: {
    productId?: string;
    serviceId?: string;
    rating: number;
    review?: string;
  }[];
};
