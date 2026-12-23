"use client";

import Image from "next/image";
import Link from "next/link";
import { realLogo } from "../../adire/lib/names";
import { photoCorners } from "../lib/styles";

/**
 * The shop's logo, or its name in heavy lettering when it has none.
 *
 * The header and footer are in the shop's own colour, and most logos are
 * drawn for white. So a logo sits on a small plate of the page's colour,
 * unless the shop says its logo already shows on its colour (`plain`).
 */
export function Logo({
  url,
  name,
  plain,
  className = "",
  onClick,
}: {
  url?: string | null;
  name: string;
  plain?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  const logo = realLogo(url);
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label={`${name || "Shop"} home`}
      className={`inline-block max-w-full min-w-0 ${className}`}
    >
      {logo ? (
        <span
          className={`relative block h-9 w-28 lg:h-12 lg:w-40 ${
            plain ? "" : `${photoCorners} bg-background`
          }`}
        >
          <Image
            src={logo}
            alt=""
            fill
            priority
            sizes="320px"
            className={`object-contain ${plain ? "object-left" : "p-1.5 lg:p-2"}`}
          />
        </span>
      ) : (
        <span className="block truncate pb-0.5 font-heading text-[28px] leading-[1.1] font-extrabold font-stretch-[88%] tracking-[-0.035em] lg:text-[36px]">
          {name}
        </span>
      )}
    </Link>
  );
}
