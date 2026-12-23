// Holding shapes while products load, the size the real ones will be.
import { container } from "../lib/styles";

const block = "animate-pulse bg-secondary motion-reduce:animate-none";

export function ProductCardSkeleton() {
  return (
    <div>
      <div className={`aspect-4/5 ${block}`} />
      <div className={`mt-3.5 h-5 w-3/4 ${block}`} />
      <div className={`mt-2 h-5 w-1/3 ${block}`} />
    </div>
  );
}

const Cards = () => (
  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4 lg:gap-6">
    {[0, 1, 2, 3].map((i) => (
      <div
        key={i}
        className={
          i === 2 ? "hidden md:block" : i === 3 ? "hidden lg:block" : ""
        }
      >
        <ProductCardSkeleton />
      </div>
    ))}
  </div>
);

/** For the shared pages, inside their own margins. */
export function ProductRailSkeleton() {
  return (
    <div aria-hidden className="w-full py-8">
      <div className={`mb-5 h-9 w-52 ${block}`} />
      <Cards />
    </div>
  );
}

/** For a home page row. */
export function ProductRowSkeleton() {
  return (
    <div aria-hidden className={container}>
      <div className={`mb-4 h-9 w-52 lg:mb-7 ${block}`} />
      <Cards />
    </div>
  );
}
