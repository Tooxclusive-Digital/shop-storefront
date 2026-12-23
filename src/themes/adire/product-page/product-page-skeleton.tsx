// The product page's holding shape: one large photo and the words beside it.
import { splitColumns } from "./layout";

const block = "animate-pulse bg-secondary motion-reduce:animate-none";

export function ProductPageSkeleton() {
  return (
    <div aria-hidden className={`${splitColumns} pb-24`}>
      <div
        className={`h-[clamp(20rem,47svh,30rem)] w-[90%] md:h-[60svh] lg:aspect-square lg:h-auto lg:max-h-[60rem] lg:w-full ${block}`}
      />
      <div className="px-4 pt-4 md:px-8 lg:px-0 lg:pt-8">
        <div className={`hidden h-5 w-40 lg:block ${block}`} />
        <div className={`h-8 w-2/3 lg:mt-4 lg:h-12 ${block}`} />
        <div className={`mt-3 hidden h-7 w-32 lg:block ${block}`} />
        <div className="mt-8 flex gap-2.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`h-[54px] w-11 lg:h-[90px] lg:w-[72px] ${block}`}
            />
          ))}
        </div>
        <div className={`mt-8 h-13 lg:h-15 ${block}`} />
      </div>
    </div>
  );
}
