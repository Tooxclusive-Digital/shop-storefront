import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { bandCorners, heading, textLink } from "../lib/styles";

/**
 * A pale tile: a few words on one side and a photo filling the other. The
 * whole tile leads where its link does.
 */
export function Tile({
  title,
  text,
  link,
  image,
  photoFirst,
  small,
  wide,
  low,
  children,
}: {
  title: string;
  text?: string;
  link?: { label: string; href: string };
  image: { src: string; alt?: string };
  /** The photo on the left instead of the right. */
  photoFirst?: boolean;
  /** One of several, so not as tall. */
  small?: boolean;
  /** Right across the page. */
  wide?: boolean;
  /** In a long list: the photo stays beside the words on a phone too. */
  low?: boolean;
  /** More to read under the text. */
  children?: ReactNode;
}) {
  const height = low
    ? "min-h-[116px] md:min-h-[220px]"
    : wide
      ? "h-[240px] md:h-full md:min-h-[380px]"
      : small
        ? "h-[180px] md:h-full md:min-h-[220px]"
        : "h-[220px] md:h-full md:min-h-[330px]";
  return (
    <div
      className={`group relative grid overflow-hidden bg-secondary text-secondary-foreground ${low ? "grid-cols-[minmax(0,1fr)_38%]" : ""} md:grid-cols-2 ${bandCorners} ${wide ? "md:col-span-full" : ""}`}
    >
      <div
        className={`flex flex-col gap-3 px-[18px] pt-3.5 pb-[18px] ${low ? "" : "max-md:order-2"} md:justify-between md:p-6 lg:p-8 ${photoFirst ? "md:order-2" : ""}`}
      >
        <div>
          <h2
            className={`${heading} tracking-[-0.02em] ${
              wide
                ? "text-[30px] leading-[1.05] lg:text-[44px] lg:leading-[1.02]"
                : small
                  ? "text-[24px] leading-[1.1] lg:text-[28px]"
                  : "text-[28px] leading-[1.05] lg:text-[36px] lg:leading-[1.02]"
            }`}
          >
            {title}
          </h2>
          {text ? (
            <p className="mt-2 max-w-[46ch] text-[16px] text-muted-foreground">
              {text}
            </p>
          ) : null}
          {children}
        </div>
        {link ? (
          <Link
            href={link.href}
            className={`${textLink} self-start after:absolute after:inset-0 ${low ? "max-md:mt-auto" : ""}`}
          >
            {link.label}
          </Link>
        ) : null}
      </div>
      <div
        className={`relative ${low ? "" : "max-md:order-1"} ${height} ${photoFirst ? "md:order-1" : ""}`}
      >
        <Image
          src={image.src}
          alt={image.alt ?? ""}
          fill
          sizes={
            wide
              ? "(min-width: 768px) 50vw, 100vw"
              : "(min-width: 768px) 25vw, 100vw"
          }
          className="object-cover"
        />
      </div>
    </div>
  );
}
