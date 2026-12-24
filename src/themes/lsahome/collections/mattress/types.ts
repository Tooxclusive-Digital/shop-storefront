import type { Product } from "@/features/Products/types/products";
import type { ProductFaqSectionV1 } from "@/config/types/pages/Product/product-sections.types";
import type { MattressRangeV1 } from "@/config/types/pages/Product/mattress-page.types";
import type { StoreLocationV1 } from "@/config/types/pages/Stores/stores-page.types";
import type { BreadcrumbItem } from "@/shared/seo/breadcrumb";
import type { BedProduct } from "../../home/bed/bed-product";
import type { Layer } from "./cut-open";
import type { Make } from "./press";
import type { HubWords } from "./words";

type Picture = { src: string; alt?: string };

/** One of the two, with only what the page needs of the product. */
export type HubMattress = Pick<
  Product,
  "slug" | "name" | "attributes" | "variations" | "moq" | "bought_by"
> & {
  /** "Signature": what the page calls it. */
  short: string;
  image: string | null;
  /** "Medium: you sink in a little, and it bounces back" */
  feel: string;
  make: Make;
  layers: Layer[];
  core: string | null;
  edge: boolean;
  photo: Picture | null;
  facts: { label: string; value: string }[];
  /** Out of five, or null when nobody has rated it. */
  rating: number | null;
  quote: { text: string; by: string; rating: number } | null;
};

export type HubExtra = {
  item: BedProduct;
  text: string;
  image: Picture | null;
  /** A cut-out keeps room around it; a photo fills its frame. */
  cutOut: boolean;
};

export type HubLink = {
  label: string;
  href: string;
  image: Picture;
  cutOut: boolean;
};

export type MattressHubProps = {
  title: string;
  crumbs: BreadcrumbItem[];
  words: HubWords;
  range: MattressRangeV1;
  pair: [HubMattress, HubMattress];
  /** Mattresses without a page of their own, which can't be drawn. */
  others: Product[];
  extras: HubExtra[];
  questions: ProductFaqSectionV1["items"];
  questionsTitle?: string;
  stores: StoreLocationV1[];
  more: { title: string; links: HubLink[] };
  /** The category's own closing words. */
  about: { title: string; html: string } | null;
};
