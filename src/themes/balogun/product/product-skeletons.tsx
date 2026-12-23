// Holding shapes while products load, the size the real ones will be.
import { container, photoCorners } from "../lib/styles";

const block = `animate-pulse bg-secondary motion-reduce:animate-none ${photoCorners}`;

export function ProductCardSkeleton() {
  return (
    <div>
      <div className={`aspect-5/6 ${block}`} />
      <div className={`mt-3 h-5 w-1/2 ${block}`} />
      <div className={`mt-2 h-4 w-3/4 ${block}`} />
    </div>
  );
}

/** Shown from this many cards up on each size of screen. */
const FROM = [
  "",
  "",
  "hidden sm:block",
  "hidden md:block",
  "hidden lg:block",
  "hidden xl:block",
];

const Cards = () => (
  <div className="grid grid-cols-2 gap-x-3 gap-y-[22px] sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-[18px] xl:grid-cols-6">
    {FROM.map((shown, i) => (
      <div key={i} className={shown}>
        <ProductCardSkeleton />
      </div>
    ))}
  </div>
);

/** For the shared pages, inside their own margins. */
export function ProductRailSkeleton() {
  return (
    <div aria-hidden className="w-full py-8">
      <div className={`mb-4 h-8 w-48 ${block}`} />
      <Cards />
    </div>
  );
}

/** For a home page row. */
export function ProductRowSkeleton() {
  return (
    <div aria-hidden className={container}>
      <div className={`mb-4 h-8 w-48 ${block}`} />
      <Cards />
    </div>
  );
}
