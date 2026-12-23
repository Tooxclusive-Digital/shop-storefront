import Link from "next/link";
import { container, outlineButton, solidButton } from "./lib/styles";

/** An address with nothing at it. */
export function NotFoundPage() {
  return (
    <div
      className={`${container} pt-14 pb-20 text-[16px] lg:pt-24 lg:pb-36 lg:text-[17px]`}
    >
      <h1 className="font-heading text-[38px] leading-[1.05] font-normal tracking-[-0.02em] text-balance lg:text-[64px]">
        We could not find that page
      </h1>
      <p className="mt-4 max-w-[52ch] leading-[1.5]">
        It may have moved, or the link may be missing a letter. Everything we
        sell is still in the shop.
      </p>
      <div className="mt-7 flex flex-wrap gap-3 max-sm:flex-col">
        <Link href="/shop" className={solidButton}>
          See all products
        </Link>
        <Link href="/" className={outlineButton}>
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
