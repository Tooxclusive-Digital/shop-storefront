import Link from "next/link";

export const WRAP = "mx-auto max-w-300 px-4 md:px-8";
export const SECTION = "border-t border-border py-14 md:py-22";
export const H2 =
  "text-[30px] leading-[1.1] font-semibold tracking-[-0.025em] md:text-[40px]";
export const LABEL =
  "text-[13px] font-semibold tracking-[0.08em] uppercase text-muted-foreground";
export const TEXT_LINK =
  "text-[15px] font-semibold underline underline-offset-4 hover:text-muted-foreground";
export const BUTTON =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5.5 text-[15px] font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";
export const BUTTON_GHOST =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-background px-5.5 text-[15px] font-semibold hover:bg-muted disabled:opacity-50";

/** Clair's section head: a plain bold title, with an optional link opposite. */
export function SectionHeading({
  title,
  linkLabel,
  linkHref,
  as: Title = "h2",
  children,
}: {
  title: string;
  linkLabel?: string;
  linkHref?: string;
  as?: "h1" | "h2";
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
      <Title className={H2}>{title}</Title>
      {children}
      {!children && linkLabel && linkHref ? (
        <Link
          href={linkHref}
          target={linkHref.startsWith("http") ? "_blank" : undefined}
          rel={linkHref.startsWith("http") ? "noreferrer" : undefined}
          className={TEXT_LINK}
        >
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}
