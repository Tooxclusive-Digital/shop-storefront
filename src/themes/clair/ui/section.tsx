import Link from "next/link";

export const WRAP = "mx-auto max-w-[1280px] px-5 md:px-10";
/** On the white page. Two in a row share the space between them. */
export const SECTION = "on-page py-15 md:py-24 [.on-page+&]:pt-0";
export const H2 =
  "text-[34px] leading-[1.08] font-semibold tracking-[-0.025em] text-balance md:text-[44px]";
export const LABEL =
  "text-[13px] font-semibold tracking-[0.08em] uppercase text-muted-foreground";
export const TEXT_LINK =
  "text-[16px] font-semibold underline underline-offset-4 hover:text-muted-foreground";
export const BUTTON =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-button,10px)] bg-primary px-5.5 text-[16px] font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";
export const BUTTON_GHOST =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-button,10px)] border border-border bg-background px-5.5 text-[16px] font-semibold hover:bg-muted disabled:opacity-50";

/** On the soft or white ground, in the text colour: for beside a primary one. */
export const BUTTON_INK =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-button,10px)] bg-foreground px-5.5 text-[16px] font-semibold text-background hover:opacity-90";
export const PHOTO = "relative overflow-hidden rounded-[14px] bg-muted";

/** Asiko's section head: a plain bold title, with an optional link opposite. */
export function SectionHeading({
  title,
  subtitle,
  linkLabel,
  linkHref,
  as: Title = "h2",
  children,
}: {
  title: string;
  subtitle?: string;
  linkLabel?: string;
  linkHref?: string;
  as?: "h1" | "h2";
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
      <div>
        <Title className={H2}>{title}</Title>
        {subtitle ? (
          <p className="mt-2.5 text-[18px] text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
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
