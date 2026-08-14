import { PageSeoConfigV1 } from "../../seo-page.types";

export type StoreLocationV1 = {
  id: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  mapsHref: string;
  image: {
    src: string;
    alt?: string;
  };
};

export type StoreValuePropV1 = {
  title: string;
  description: string;
};

export type StoresPageConfigV1 = {
  seo?: PageSeoConfigV1;
  header?: {
    eyebrow?: string;
    heading?: string;
    description?: string;
    cta?: string;
  };
  locations: StoreLocationV1[];
  whyShopInStore?: {
    eyebrow?: string;
    heading?: string;
    items: StoreValuePropV1[];
  };
};
