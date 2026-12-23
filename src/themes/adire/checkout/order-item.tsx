"use client";

import Image from "next/image";
import {
  RemoveItemButton,
  type CartItemRowProps,
} from "@/features/checkout/ui/cart-item-row";
import { useDisplayLineMoney } from "@/features/display-currency/hooks/use-display-money";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { wholeAmounts } from "../product/product-price";

/**
 * "Linen Trousers - Mustard / XS" as a name and its options: the checkout
 * keeps the two in one line of text.
 */
const split = (name: string) => {
  const at = name.lastIndexOf(" - ");
  return at < 1
    ? { title: name, options: "" }
    : {
        title: name.slice(0, at),
        options: name
          .slice(at + 3)
          .split(" / ")
          .join(", "),
      };
};

/** One product in the checkout's summary, as the bag shows it. */
export function OrderItem(props: CartItemRowProps) {
  const { item } = props;
  const lineMoney = useDisplayLineMoney();
  const picked = Object.values(item.attributes ?? {}).filter(Boolean);
  const { title, options } = picked.length
    ? { title: item.name, options: picked.join(", ") }
    : split(item.name);

  return (
    <div className="grid grid-cols-[64px_1fr_auto] gap-4 text-[16px] leading-[1.35] lg:text-[17px]">
      <span className="relative block h-20 bg-secondary">
        <Image
          src={item.image || PRODUCT_IMAGE_PLACEHOLDER}
          alt=""
          fill
          sizes="64px"
          className="object-cover object-[50%_20%]"
        />
      </span>
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        {options ? <p className="text-muted-foreground">{options}</p> : null}
        {item.quantity > 1 ? (
          <p className="text-muted-foreground">Quantity {item.quantity}</p>
        ) : null}
        <RemoveItemButton {...props} className="text-[15px]" />
      </div>
      <p>{wholeAmounts(lineMoney(item.unitPrice, item.quantity))}</p>
    </div>
  );
}
