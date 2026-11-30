import { cn } from "@/lib/utils";
import { ClampedDescription } from "./clamped-description";

type MobileProductIntroProps = {
  /** The product's most specific category, when it has one. */
  category?: string | null;
  name: string;
  description?: string | null;
  className?: string;
  /** Each theme passes the type classes its details panel uses. */
  categoryClassName?: string;
  nameClassName?: string;
  descriptionClassName?: string;
};

/**
 * Category, name and description at the top of a product page on mobile,
 * above the photos, so what sits directly under the photos is the choice
 * of size, colour and other options. The details panel hides its own
 * copies on mobile when this is shown (its `mobileIntroAbove` prop).
 *
 * The description is clamped to three lines with "Read more": the full
 * copy here would push the photos off the first screen.
 */
export function MobileProductIntro({
  category,
  name,
  description,
  className,
  categoryClassName,
  nameClassName,
  descriptionClassName,
}: MobileProductIntroProps) {
  return (
    <div className={className}>
      {category ? (
        <span className={cn("block", categoryClassName)}>{category}</span>
      ) : null}
      <h1 className={nameClassName}>{name}</h1>
      {description ? (
        <div className="mt-3">
          <ClampedDescription
            html={description}
            className={descriptionClassName}
          />
        </div>
      ) : null}
    </div>
  );
}
