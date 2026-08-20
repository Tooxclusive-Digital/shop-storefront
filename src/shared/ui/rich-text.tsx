import { cn } from "@/lib/utils";

/**
 * Renders a trusted HTML string with the theme's typography.
 *
 * Tailwind's `prose` ships its own greys and font stack, so every place
 * that used it was re-specifying `prose-headings:font-heading`,
 * `text-muted-foreground` and friends to claw the theme back — a dozen
 * slightly different class strings that drifted apart. This centralises
 * that mapping so a typography change is one edit.
 *
 * The HTML is authored by us (config, CMS copy) rather than submitted by
 * shoppers, which is what makes dangerouslySetInnerHTML acceptable here.
 * Do not pass user-generated content through this component.
 */
export function RichText({
  html,
  size = "base",
  className,
}: {
  html: string;
  /** "sm" for dense contexts (accordions, cards); "base" for full pages. */
  size?: "sm" | "base";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "prose max-w-none",
        // Headings take the theme's display face and foreground colour;
        // prose would otherwise render them in its own grey and stack.
        "prose-headings:font-heading prose-headings:font-semibold prose-headings:text-foreground",
        "prose-strong:text-foreground",
        "prose-a:text-foreground prose-a:underline",
        "prose-p:leading-relaxed prose-p:text-muted-foreground",
        "prose-li:text-muted-foreground",
        "prose-ul:list-disc prose-ul:pl-5",
        size === "sm"
          ? "prose-sm prose-h1:text-xl prose-h2:text-base prose-h2:md:text-lg prose-p:text-sm prose-p:md:text-base prose-li:text-sm"
          : "prose-h1:text-3xl prose-h1:md:text-4xl prose-h1:mb-10 prose-h2:text-lg prose-h2:md:text-xl prose-p:text-sm prose-p:md:text-base prose-li:text-sm prose-li:md:text-base",
        className,
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
