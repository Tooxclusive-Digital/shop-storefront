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
    <div className="mb-3.5 flex items-end justify-between gap-6 lg:mb-[18px]">
      <div className="min-w-0">
        {title ? <h2 className={sectionTitle}>{title}</h2> : null}
        {subtitle ? (
          <p className="mt-1 max-w-[60ch] text-[16px] text-muted-foreground">
            {subtitle}
          </p>
        ) : null}
      </div>
      {link ? (
        <Link href={link.href} className={`${textLink} shrink-0`}>
          {link.label}
        </Link>
      ) : null}
    </div>
  );
}
