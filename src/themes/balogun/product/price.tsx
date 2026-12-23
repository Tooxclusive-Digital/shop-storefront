"use client";

import { ProductPrice } from "../../adire/product/product-price";

const SIZES = {
  card: "text-[18px] leading-[1.2] [&_s]:text-[14px]",
  small: "text-[17px] leading-[1.25] [&_s]:text-[14px]",
  large: "text-[24px] leading-[1.15] lg:text-[28px] [&_s]:text-[16px]",
  page: "font-heading text-[30px] leading-[1.05] font-stretch-[88%] tracking-[-0.02em] lg:text-[42px] [&_s]:text-[17px] [&_s]:tracking-normal",
};

/** A price as Balogun writes it: heavy, with what it was small beside it. */
export function Price({
  size = "card",
  ...price
}: React.ComponentProps<typeof ProductPrice> & {
  size?: keyof typeof SIZES;
}) {
  return (
    <p
      className={`font-bold [&_a]:text-[15px] [&_a]:font-semibold [&_s]:ml-0.5 [&_s]:font-sans [&_s]:font-normal [&_s]:font-stretch-normal [&_span]:font-bold ${SIZES[size]}`}
    >
      <ProductPrice {...price} />
    </p>
  );
}
