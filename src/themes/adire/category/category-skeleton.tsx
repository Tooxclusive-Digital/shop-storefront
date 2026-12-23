// The category page's holding shape: its name, the bar, and one large
// photo beside four small ones.
import { container } from "../lib/styles";
import { ProductCardSkeleton } from "../product/product-skeletons";

const block = "animate-pulse bg-secondary motion-reduce:animate-none";

export function CategorySkeleton() {
  return (
    <div aria-hidden className="pb-24">
      <div className={`${container} pt-6 pb-4 lg:pt-13 lg:pb-7.5`}>
        <div className={`h-15 w-56 lg:h-26 lg:w-96 ${block}`} />
      </div>
      <div className="h-13 border-y border-border lg:mx-12 lg:h-16" />
      <div
        className={`${container} grid grid-cols-2 gap-x-3 gap-y-7 pt-5 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:pt-7`}
      >
        <div
          className={`aspect-4/5 max-md:col-span-2 lg:col-span-2 lg:row-span-2 lg:aspect-auto ${block}`}
        />
        {[0, 1, 2, 3].map((i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
