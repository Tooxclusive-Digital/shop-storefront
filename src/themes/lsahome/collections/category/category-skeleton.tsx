import { Skeleton } from "@/shared/ui/skeleton";
import { bedVars } from "../../home/bed/styles";

/** The category page before it arrives: its band, its bar and its photos,
 *  where they will be. */
export function CategorySkeleton() {
  return (
    <div style={bedVars}>
      <div className="bg-(--sand) px-(--pad) pt-[clamp(10px,1vw,16px)] pb-5">
        <Skeleton className="h-4 w-52" />
        <Skeleton className="mt-3 h-11 w-72 max-w-full md:h-14 md:w-96" />
        <Skeleton className="mt-6 h-6.5 w-[70%]" />
      </div>
      <div className="flex min-h-15 items-center justify-between border-b px-(--pad)">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-5 w-40" />
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-6.5 px-(--pad) pt-4.5 pb-16 md:grid-cols-4 md:gap-x-[clamp(12px,1.5vw,22px)] md:gap-y-[clamp(30px,3vw,44px)] md:pt-[clamp(18px,2vw,30px)]">
        {Array.from({ length: 9 }, (_, i) => (
          <div
            key={i}
            className={i ? "min-w-0" : "col-span-2 flex flex-col md:row-span-2"}
          >
            <Skeleton
              className={
                i ? "aspect-4/5" : "aspect-square md:aspect-auto md:flex-1"
              }
            />
            <Skeleton className="mt-3 h-5 w-[70%]" />
            <Skeleton className="mt-2 h-4 w-[40%]" />
          </div>
        ))}
      </div>
    </div>
  );
}
