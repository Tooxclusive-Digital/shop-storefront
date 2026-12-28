import Link from "next/link";
import { H2, LINK } from "../../ui";

export { PAGE_SECTION, SECTION, WRAP } from "../../ui";

// Suku's section head: a large serif title, with an optional plain link at
// the far end of the same line.
export function SectionHeading({
  title,
  subtitle,
  linkLabel,
  linkHref,
}: {
  title: string;
  subtitle?: string;
  linkLabel?: string;
  linkHref?: string;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
      <div>
        <h2 className={H2}>{title}</h2>
        {subtitle ? (
          <p className="mt-3 text-[18px] opacity-80">{subtitle}</p>
        ) : null}
      </div>
      {linkLabel && linkHref ? (
        <Link
          href={linkHref}
          target={linkHref.startsWith("http") ? "_blank" : undefined}
          rel={linkHref.startsWith("http") ? "noreferrer" : undefined}
          className={LINK}
        >
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}
