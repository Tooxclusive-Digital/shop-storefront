import Link from "next/link";

// Calla's section head: a large serif title, with an optional plain link
// at the far end of the same line.
export function SectionHeading({
  title,
  linkLabel,
  linkHref,
}: {
  title: string;
  linkLabel?: string;
  linkHref?: string;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-12">
      <h2 className="font-heading text-[44px] leading-none md:text-[64px]">
        {title}
      </h2>
      {linkLabel && linkHref ? (
        <Link
          href={linkHref}
          className="text-[15px] font-medium underline underline-offset-[5px]"
        >
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}

export const SECTION = "border-t border-border py-16 md:py-24";
export const WRAP = "mx-auto max-w-7xl px-4 md:px-10";
