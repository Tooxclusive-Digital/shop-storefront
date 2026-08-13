import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { BreadcrumbItem } from "@/shared/seo/breadcrumb";

/**
 * lsahome's own breadcrumb — "Home" (and any non-final crumb) in the
 * lighter secondary green, the current page in the darker primary green.
 * Not a shared/facade component since only lsahome's collection pages
 * need this specific two-tone treatment.
 */
export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm mb-4">
      <ol className="flex items-center flex-wrap gap-1.5">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1.5">
              {!isLast ? (
                <Link
                  href={item.href || "#"}
                  className="text-secondary hover:text-primary transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="font-medium text-primary">
                  {item.label}
                </span>
              )}

              {!isLast && (
                <ChevronRight className="h-3.5 w-3.5 text-secondary" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
