// The holding shape of a page of products: its name, the filters down the
// left on a laptop, and the products.
import { container, photoCorners } from "../lib/styles";
import { ProductCardSkeleton } from "../product/product-skeletons";

const block = `animate-pulse bg-secondary motion-reduce:animate-none ${photoCorners}`;

export function CategorySkeleton() {
  return (
    <div aria-hidden className={`${container} pt-4 pb-6 lg:pt-7 lg:pb-14`}>
      <div className={`h-8 w-40 lg:h-[46px] lg:w-64 ${block}`} />
      <div className={`mt-5 h-11 w-56 lg:hidden ${block}`} />
      <div className="mt-3 lg:mt-14 lg:grid lg:grid-cols-[256px_minmax(0,1fr)] lg:gap-9">
        <div className="hidden space-y-4 lg:block">
          {[0, 1, 2].map((i) => (
            <div key={i} className="border-t border-border pt-4">
              <div className={`h-5 w-24 ${block}`} />
              <div className={`mt-4 h-24 ${block}`} />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-[22px] sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 lg:gap-x-[18px] lg:gap-y-7 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
