import Link from "next/link";
import { container, heading, outlineButton, solidButton } from "./lib/styles";

/** An address with nothing at it. */
export function NotFoundPage() {
  return (
    <div className={`${container} pt-10 pb-10 text-[16px] lg:pt-16 lg:pb-20`}>
      <h1
        className={`${heading} text-[32px] leading-[1.05] tracking-[-0.02em] lg:text-[46px]`}
      >
        We could not find that page
      </h1>
      <p className="mt-3 max-w-[56ch] leading-[1.5]">
        It may have moved, or the link may be missing a letter. Try the search
        at the top, or start from the shop.
      </p>
      <div className="mt-6 flex flex-wrap gap-3 max-sm:flex-col">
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
