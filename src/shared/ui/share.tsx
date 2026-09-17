"use client";

import * as React from "react";
import { Check, Link2, Share2 } from "lucide-react";
import {
  FaFacebookF,
  FaEnvelope,
  FaPinterestP,
  FaWhatsapp,
  FaXTwitter,
} from "react-icons/fa6";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export type ShareChannel =
  "whatsapp" | "facebook" | "x" | "pinterest" | "email" | "copy";

/**
 * Each platform's own colour, so a share row is scannable by shape AND
 * hue rather than six identical grey circles.
 *
 * Hex rather than Tailwind tokens: these are other companies' brand
 * colours, not ours, and pinning them to the palette would drift the
 * moment the theme changes. X is black by brand, which needs a light
 * value in dark mode — hence the pair.
 *
 * Email and copy are ours, not a platform's, so they follow the theme
 * and stay neutral.
 */
const BRAND_COLOR: Partial<
  Record<ShareChannel, { light: string; dark: string }>
> = {
  whatsapp: { light: "#25D366", dark: "#25D366" },
  facebook: { light: "#1877F2", dark: "#1877F2" },
  // X is black by brand, which disappears against a dark background —
  // white is the mark's own inverse, used on its dark-theme assets.
  x: { light: "#000000", dark: "#FFFFFF" },
  pinterest: { light: "#E60023", dark: "#E60023" },
};

const DEFAULT_CHANNELS: ShareChannel[] = [
  "whatsapp",
  "facebook",
  "x",
  "pinterest",
  "email",
  "copy",
];

/**
 * Inline share row — reusable across PDPs, blog posts, and anywhere else
 * a page is worth passing on.
 *
 * Deliberately not the blog's FloatingShare: that one is fixed-position
 * furniture that overlays the page. This sits in normal flow, so it can
 * live inside a product column without covering anything.
 *
 * `url` is optional and resolves to the current page on the client. It is
 * read after mount rather than during render — window is unavailable on
 * the server, and reading it during the first client render would produce
 * markup that differs from the server's.
 */
export function Share({
  url,
  title,
  text,
  image,
  channels = DEFAULT_CHANNELS,
  label = "Share",
  className,
  iconClassName,
}: {
  /** Defaults to the current page URL. */
  url?: string;
  title: string;
  /** Falls back to `title` where a channel wants body copy. */
  text?: string;
  /** Pinterest requires an image to pin; the channel is skipped without one. */
  image?: string | null;
  channels?: ShareChannel[];
  /** Set to null to hide the leading label. */
  label?: string | null;
  className?: string;
  iconClassName?: string;
}) {
  const [href, setHref] = React.useState(url ?? "");
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (url) {
      setHref(url);
      return;
    }
    if (typeof window !== "undefined") setHref(window.location.href);
  }, [url]);

  // Reverts the copied checkmark; cleared on unmount so a fast navigation
  // away doesn't set state on an unmounted component.
  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const body = text ?? title;

  const enc = React.useMemo(
    () => ({
      url: encodeURIComponent(href),
      title: encodeURIComponent(title),
      text: encodeURIComponent(body),
      image: encodeURIComponent(image ?? ""),
    }),
    [href, title, body, image],
  );

  const openShare = React.useCallback((target: string) => {
    window.open(target, "_blank", "noopener,noreferrer,width=640,height=560");
  }, []);

  const copyLink = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
      toast.success("Link copied");
    } catch {
      // Clipboard API needs a secure context and permission; fall back to
      // the legacy path rather than leaving the click doing nothing.
      const ta = document.createElement("textarea");
      ta.value = href;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        toast.success("Link copied");
      } catch {
        toast.error("Couldn't copy the link");
      }
      document.body.removeChild(ta);
    }
  }, [href]);

  const CHANNELS: Record<
    ShareChannel,
    { label: string; icon: React.ReactNode; onClick: () => void } | null
  > = {
    whatsapp: {
      label: "WhatsApp",
      icon: <FaWhatsapp />,
      onClick: () =>
        openShare(
          `https://api.whatsapp.com/send?text=${enc.text}%20${enc.url}`,
        ),
    },
    facebook: {
      label: "Facebook",
      icon: <FaFacebookF />,
      onClick: () =>
        openShare(`https://www.facebook.com/sharer/sharer.php?u=${enc.url}`),
    },
    x: {
      label: "X",
      icon: <FaXTwitter />,
      onClick: () =>
        openShare(
          `https://twitter.com/intent/tweet?text=${enc.text}&url=${enc.url}`,
        ),
    },
    // Pinterest pins an image, so it is dropped entirely rather than
    // opening a composer the user cannot complete.
    pinterest: image
      ? {
          label: "Pinterest",
          icon: <FaPinterestP />,
          onClick: () =>
            openShare(
              `https://pinterest.com/pin/create/button/?url=${enc.url}&media=${enc.image}&description=${enc.text}`,
            ),
        }
      : null,
    email: {
      label: "Email",
      icon: <FaEnvelope />,
      onClick: () =>
        window.location.assign(
          `mailto:?subject=${enc.title}&body=${enc.text}%0A%0A${enc.url}`,
        ),
    },
    copy: {
      label: copied ? "Copied" : "Copy link",
      icon: copied ? <Check /> : <Link2 />,
      onClick: copyLink,
    },
  };

  const active = channels
    .map((c) => ({ key: c, ...(CHANNELS[c] ?? {}) }))
    .filter(
      (
        c,
      ): c is {
        key: ShareChannel;
        label: string;
        icon: React.ReactNode;
        onClick: () => void;
      } => Boolean(c.label && c.onClick),
    );

  const nativeShare = React.useCallback(async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text: body, url: href });
      } catch {
        // Dismissed by the user — not an error worth surfacing.
      }
    }
  }, [title, body, href]);

  // Deferred past hydration rather than read during render. `navigator`
  // does not exist on the server, so a direct check renders no button
  // server-side and one client-side — a guaranteed hydration mismatch,
  // and exactly the "server/client branch" React's error names.
  //
  // useSyncExternalStore rather than an effect: it takes a server
  // snapshot as a first-class argument, so the first client render
  // matches the HTML and the button appears on the next paint. An
  // effect would setState during hydration, which the React Compiler
  // rejects.
  const canNativeShare = React.useSyncExternalStore(
    () => () => {},
    () => typeof navigator !== "undefined" && "share" in navigator,
    () => false,
  );

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {label ? (
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {/* The OS share sheet, where the platform offers one — it reaches
            apps no hardcoded list can (Messages, AirDrop, Signal). Shown
            alongside the explicit channels rather than replacing them, so
            desktop users still get one-click targets. */}
        {canNativeShare ? (
          <button
            type="button"
            onClick={nativeShare}
            aria-label="Share"
            title="Share"
            className={cn(
              "flex size-9 cursor-pointer items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground sm:hidden",
              iconClassName,
            )}
          >
            <Share2 className="size-4" />
          </button>
        ) : null}

        {active.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={c.onClick}
            aria-label={`Share via ${c.label}`}
            title={c.label}
            className={cn(
              "flex size-9 cursor-pointer items-center justify-center rounded-full border border-border transition-colors [&>svg]:size-4",
              // A branded channel keeps its own colour and darkens its
              // border on hover; email and copy are ours, so they take
              // the theme's primary like any other control.
              BRAND_COLOR[c.key]
                ? "text-(--brand) hover:border-current hover:bg-current/10"
                : "text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground",
              iconClassName,
            )}
            // Two custom properties rather than one inline colour: an
            // inline style cannot respond to the dark class, and X needs
            // to invert. globals.css swaps --brand to --brand-dark under
            // .dark.
            style={
              BRAND_COLOR[c.key]
                ? ({
                    "--brand": BRAND_COLOR[c.key]!.light,
                    "--brand-dark": BRAND_COLOR[c.key]!.dark,
                  } as React.CSSProperties)
                : undefined
            }
          >
            {c.icon}
          </button>
        ))}
      </div>
    </div>
  );
}
