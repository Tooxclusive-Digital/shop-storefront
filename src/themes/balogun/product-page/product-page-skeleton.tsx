// The product page's holding shape: the photo, the facts and the panel.
import { photoCorners } from "../lib/styles";
import { bleed, columns, top } from "./layout";

const block = `animate-pulse bg-secondary motion-reduce:animate-none ${photoCorners}`;

export function ProductPageSkeleton() {
  return (
    <div aria-hidden className={`${columns} pb-10 lg:pt-10 lg:pb-24`}>
      <div className="min-w-0 max-lg:contents">
        <div className={top}>
          <div
            className={`h-[clamp(20rem,42svh,30rem)] md:h-[56svh] lg:h-[560px] xl:h-[640px] ${block} ${bleed}`}
          />
          <div className="max-lg:order-3 lg:mt-6 xl:mt-0">
            <div className={`hidden h-11 w-4/5 lg:block ${block}`} />
            <div className={`mt-6 h-14 ${block}`} />
            <div className={`mt-6 h-40 ${block}`} />
          </div>
        </div>
      </div>
      <div className="max-lg:order-2 max-lg:pt-3.5 lg:rounded-[calc(var(--radius)*1.8)] lg:bg-secondary/60 lg:p-6">
        <div className={`h-8 w-32 lg:h-11 ${block}`} />
        <div className={`mt-3 h-6 w-2/3 ${block}`} />
        <div className={`mt-5 h-24 ${block}`} />
        <div className={`mt-5 h-14 ${block}`} />
      </div>
    </div>
  );
}
