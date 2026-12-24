"use client";

import { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { HiOutlineXMark } from "react-icons/hi2";
import type { FooterConfigV1 } from "@/config/types/footer.types";

/** Wait before the first nudge — long enough not to interrupt the landing. */
const FIRST_NUDGE_MS = 4000;
/** Gap between nudges. Sparse on purpose: constant motion reads as an ad. */
const NUDGE_INTERVAL_MS = 12000;
/** How long one wiggle runs. Matches the animation duration below. */
const NUDGE_DURATION_MS = 900;

export function WhatsAppButton({
  config,
  open,
  onClick,
}: {
  config: NonNullable<FooterConfigV1["whatsapp"]>;
  open: boolean;
  onClick: () => void;
}) {
  // Periodic wiggle rather than a permanent one — a button that never stops
  // moving stops reading as an invitation and starts reading as a banner ad.
  const [nudging, setNudging] = useState(false);
  // Cleared for good on first interaction: re-badging a conversation the
  // visitor has already seen is the kind of fake urgency that erodes trust
  // in the widget. Set from the click rather than from `open` changing, so
  // it survives the panel being closed again.
  const [dismissed, setDismissed] = useState(false);

  const handleClick = () => {
    setDismissed(true);
    onClick();
  };

  useEffect(() => {
    if (open || dismissed) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let stop: ReturnType<typeof setTimeout>;
    const run = () => {
      setNudging(true);
      stop = setTimeout(() => setNudging(false), NUDGE_DURATION_MS);
    };

    const first = setTimeout(run, FIRST_NUDGE_MS);
    const repeat = setInterval(run, NUDGE_INTERVAL_MS);

    return () => {
      clearTimeout(first);
      clearTimeout(stop);
      clearInterval(repeat);
    };
  }, [open, dismissed]);

  if (!config.enabled) return null;

  const positionClass =
    config.position === "bottom-left" ? "left-6" : "right-6";

  const showAttention = !open && !dismissed;

  return (
    // Raised clear of a full-screen hero's arrows and dots, which run
    // along its bottom edge (was bottom-6). A theme with a bar along the
    // bottom lifts it further with --sf-whatsapp-bottom.
    <div
      className={`fixed bottom-(--sf-whatsapp-bottom,5rem) ${positionClass} z-50 transition-[bottom] duration-300`}
    >
      {/* Halo — sits behind the button and never intercepts clicks. Rendered
          only while closed, so an open panel isn't framed by a pulse. */}
      {showAttention ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-green-500/40"
          style={{ animationDuration: "2.2s" }}
        />
      ) : null}

      <button
        type="button"
        onClick={handleClick}
        aria-label={open ? "Close WhatsApp" : "Chat on WhatsApp"}
        aria-expanded={open}
        className={`
          relative flex h-14 w-14 items-center justify-center
          rounded-full text-white shadow-lg transition
          ${open ? "bg-green-500 hover:bg-green-800" : "bg-green-500 hover:bg-green-600"}
          hover:scale-105
          focus:outline-none focus:ring-2 focus:ring-green-400
          cursor-pointer
        `}
        style={
          nudging
            ? { animation: `wa-nudge ${NUDGE_DURATION_MS}ms ease-in-out` }
            : undefined
        }
      >
        {open ? (
          <HiOutlineXMark className="h-7 w-7" />
        ) : (
          <FaWhatsapp className="h-7 w-7" />
        )}

        {/* Unread badge — one waiting message, which is literally true: the
            greeting is sitting in the panel. */}
        {showAttention ? (
          <span
            aria-hidden
            className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[11px] font-bold text-white ring-2 ring-white"
          >
            1
          </span>
        ) : null}
      </button>

      {/* Keyframes live here rather than in globals.css so the whole widget
          stays self-contained — it's mounted per-theme, not app-wide. */}
      <style jsx global>{`
        @keyframes wa-nudge {
          0%,
          100% {
            transform: rotate(0deg) scale(1);
          }
          15% {
            transform: rotate(-12deg) scale(1.06);
          }
          30% {
            transform: rotate(10deg) scale(1.06);
          }
          45% {
            transform: rotate(-8deg) scale(1.04);
          }
          60% {
            transform: rotate(6deg) scale(1.02);
          }
          75% {
            transform: rotate(-3deg) scale(1.01);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes wa-nudge {
            0%,
            100% {
              transform: none;
            }
          }
        }
      `}</style>
    </div>
  );
}
