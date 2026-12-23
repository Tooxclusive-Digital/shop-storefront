"use client";

import Link from "next/link";
import Image from "next/image";
import { realLogo } from "../lib/names";

/** The shop's logo, or its name in the heading font when it has none. */
export function Logo({
  url,
  name,
  className = "h-9 w-28 lg:h-12 lg:w-40",
  align = "object-center",
  onClick,
}: {
  url?: string | null;
  name: string;
  className?: string;
  align?: "object-center" | "object-left";
  onClick?: () => void;
}) {
  const logo = realLogo(url);
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label={`${name || "Shop"} home`}
      className="inline-block max-w-full"
    >
      {logo ? (
        <span className={`relative block ${className}`}>
          <Image
            src={logo}
            alt=""
            fill
            priority
            sizes="320px"
            className={`object-contain ${align}`}
          />
        </span>
      ) : (
        <span className="block truncate font-heading text-[26px] leading-tight font-medium lg:text-[36px]">
          {name}
        </span>
      )}
    </Link>
  );
}
