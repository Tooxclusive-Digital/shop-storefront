"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/features/Products/types/products";
import { pickableOptions } from "@/features/Products/lib/variant-options";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/shared/ui/dialog";
import { useReturnFocus } from "../../adire/lib/use-return-focus";
import { useAddToBag } from "../../adire/product/use-add-to-bag";
import { heading, iconButton, photoCorners, textLink } from "../lib/styles";
import { Price } from "./price";
import { ProductBuy } from "./product-buy";

/** With more to choose than this, the product's own page does it better. */
const MAX_OPTIONS = 3;

/**
 * The round plus on a card's photo. A product with nothing to choose goes
 * straight into the cart; one with colours or sizes asks for them first,
 * over the page. Sets open their own page.
 */
export function AddButton({ slug, name }: { slug: string; name: string }) {
  const router = useRouter();
  const queries = useQueryClient();
  const { add, adding } = useAddToBag();
  const [looking, setLooking] = useState(false);
  const [asking, setAsking] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);
  const busy = looking || adding;

  const press = async () => {
    if (busy) return;
    setLooking(true);
    try {
      // The cards' own lists leave out some options and don't say which
      // products are sets.
      const product = await queries.fetchQuery<Product>({
        queryKey: ["product-to-add", slug],
        queryFn: async () => {
          const res = await fetch(`/api/products/${encodeURIComponent(slug)}`);
          if (!res.ok) throw new Error("Unable to add this");
          return res.json();
        },
        staleTime: 60 * 1000,
        retry: false,
      });
      const options = pickableOptions(product.attributes);
      if (product.type === "bundle" || options.length > MAX_OPTIONS)
        router.push(`/products/${product.slug}`);
      else if (options.length) {
        setAsking(product);
        setOpen(true);
      } else await add(product, product.variations?.[0]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to add this");
    } finally {
      setLooking(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={press}
        aria-label={`Add ${name} to cart`}
        aria-busy={busy}
        className="absolute right-2 bottom-2 grid size-11 cursor-pointer place-items-center rounded-full bg-background text-(color:--brand-ink) shadow-[0_1px_4px_rgb(0_0_0/0.28)] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none dark:text-foreground"
      >
        {busy ? (
          <Loader2 className="size-5 animate-spin" aria-hidden />
        ) : (
          <Plus className="size-[22px]" strokeWidth={2.2} aria-hidden />
        )}
      </button>
      {asking ? (
        <ChooseFirst product={asking} open={open} onOpenChange={setOpen} />
      ) : null}
    </>
  );
}

/** Colour and size, over the page: from the bottom on a phone. */
function ChooseFirst({
  product,
  open,
  onOpenChange,
}: {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const focus = useReturnFocus();
  const close = () => onOpenChange(false);
  const photo = product.images?.[0]?.src || PRODUCT_IMAGE_PLACEHOLDER;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        {...focus}
        aria-describedby={undefined}
        showCloseButton={false}
        className="top-auto bottom-0 block max-h-[90svh] max-w-none translate-y-0 overflow-y-auto rounded-none rounded-t-[calc(var(--radius)*1.8)] border-0 bg-background p-0 text-[15px] text-foreground sm:top-1/2 sm:bottom-auto sm:max-w-[720px] sm:-translate-y-1/2 sm:rounded-[calc(var(--radius)*1.8)]"
      >
        <div className="grid sm:grid-cols-[260px_1fr]">
          <div className="relative hidden bg-secondary sm:block">
            <Image
              src={photo}
              alt=""
              fill
              sizes="260px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6">
            <div className="grid grid-cols-[64px_1fr_auto] items-start gap-3 sm:grid-cols-[1fr_auto]">
              <span
                className={`relative block aspect-5/6 overflow-hidden bg-secondary sm:hidden ${photoCorners}`}
              >
                <Image
                  src={photo}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </span>
              <div className="min-w-0">
                <Price
                  size="large"
                  regularPrice={product.regular_price}
                  salePrice={product.sale_price}
                  onSale={product.on_sale}
                  priceHtml={product.price_html}
                />
                <DialogTitle
                  className={`${heading} mt-1 text-[18px] leading-[1.2] tracking-normal`}
                >
                  {product.name}
                </DialogTitle>
              </div>
              <DialogClose
                className={`${iconButton} -mt-2 -mr-2`}
                aria-label="Close"
              >
                <X className="size-6" strokeWidth={1.8} />
              </DialogClose>
            </div>
            <ProductBuy product={product} onBought={close} />
            <p className="mt-2 text-center">
              <Link
                href={`/products/${product.slug}`}
                onClick={close}
                className={`${textLink} inline-block py-2.5`}
              >
                See all the details
              </Link>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
