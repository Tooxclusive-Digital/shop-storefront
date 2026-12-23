import Link from "next/link";
import { sectionTitle, textLink } from "../lib/styles";

/** A section's title, with a link to more on the right. */
export function SectionHead({
  title,
  subtitle,
  link,
}: {
  title?: string;
  subtitle?: string;
  link?: { label: string; href: string };
}) {
  if (!title && !subtitle && !link) return null;
  return (
    <div className="mb-5 flex items-end justify-between gap-6 lg:mb-8">
      <div className="min-w-0">
        {title ? <h2 className={sectionTitle}>{title}</h2> : null}
        {subtitle ? (
          <p className="mt-1.5 max-w-[60ch] text-[16px] text-muted-foreground lg:text-[17px]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {link ? (
        <Link
          href={link.href}
          className={`${textLink} shrink-0 text-[16px] lg:text-[17px]`}
        >
          {link.label}
        </Link>
      ) : null}
    </div>
  );
}
