"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { HiOutlineXMark } from "react-icons/hi2";
import { IoSend } from "react-icons/io5";
import type { FooterConfigV1 } from "@/config/types/footer.types";
import { trackWhatsAppClick } from "@/shared/analytics/whatsapp-click";

/**
 * How long the "…" bubble shows before the greeting lands. Long enough to
 * read as someone typing, short enough not to make a shopper wait for the
 * one piece of information the panel exists to give them.
 */
const TYPING_MS = 1200;

/** WhatsApp's own header teal — used unless a store sets its own brandColor. */
const DEFAULT_BRAND = "#075E54";

/**
 * The doodle pattern behind WhatsApp conversations, inlined as an SVG data
 * URI. A remote asset would be blocked by the storefront CSP and a PNG in
 * /public is more weight than a handful of repeating strokes deserve.
 */
const CHAT_BG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'%3E%3Cg fill='none' stroke='%23000' stroke-opacity='.04' stroke-width='1.5'%3E%3Cpath d='M12 10c2-3 6-3 8 0M40 14c1.5-2.5 5-2.5 6.5 0M8 38c2.5-2 5.5-1 6.5 1.5M44 44c2-2.5 5.5-2 7 .5M24 30c1.5-2 4.5-2 6 0'/%3E%3Ccircle cx='30' cy='52' r='3'/%3E%3Ccircle cx='52' cy='28' r='2.5'/%3E%3Ccircle cx='10' cy='22' r='2'/%3E%3C/g%3E%3C/svg%3E\")";

export function WhatsAppPopup({
  config,
  onClose,
  storeName,
  storeLogoUrl,
  placementClassName,
}: {
  config: NonNullable<FooterConfigV1["whatsapp"]>;
  onClose: () => void;
  /** Falls back into the header title when the block sets no title of its own. */
  storeName?: string;
  storeLogoUrl?: string;
  /** Where it sits, when it isn't over the WhatsApp button: the assistant
   * opens it above its own (StoreChat). */
  placementClassName?: string;
}) {
  const [message, setMessage] = useState("");

  // The greeting arrives after a beat of "typing", the way a real reply
  // would. Motion-sensitive visitors get it immediately instead — the
  // delay is decoration, and withholding content for it would be worse
  // than skipping the effect. Resolved in the initialiser rather than an
  // effect so those visitors never see the dots flash first.
  const [typing, setTyping] = useState(
    () =>
      !(
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ),
  );

  useEffect(() => {
    if (!typing) return;
    const t = setTimeout(() => setTyping(false), TYPING_MS);
    return () => clearTimeout(t);
    // Runs once: `typing` only ever goes true -> false, and re-arming the
    // timer when it flips would restart the animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The header is the store's identity, so the real store name (resolved by
  // the backend) beats these older boilerplate titles. A store that sets a
  // genuinely personal title — "Chat with Emilia" — still wins outright.
  const isPlaceholderTitle =
    !!config.title &&
    ["start a conversation", "chat on whatsapp", "chat with us"].includes(
      config.title.trim().toLowerCase(),
    );

  const title =
    (isPlaceholderTitle ? undefined : config.title) ??
    storeName ??
    config.title ??
    "Start a Conversation";
  // Names the store and asks a question, so the bubble reads like a person
  // opening a conversation rather than instructions for using the widget.
  const intro =
    config.intro ?? `Hi, welcome to ${title}. How can we help you today? 🙂`;
  const note = config.note ?? "The team typically replies in a few minutes.";
  const agents = config.agents ?? [];
  const brand = config.brandColor ?? DEFAULT_BRAND;
  const logo = config.logoUrl ?? storeLogoUrl;

  // Multi-agent stores still need to pick a recipient, so the roster stays.
  // With exactly one agent — the common case — the composer sends straight
  // to them and the roster would just be a second copy of the same name.
  const singleAgent = agents.length === 1 ? agents[0] : undefined;

  if (!config.enabled) return null;

  const sanitizePhone = (phone: string) => phone.replace(/\D/g, "");

  const makeHref = (phone: string, text?: string) => {
    const base = `https://wa.me/${sanitizePhone(phone)}`;
    if (!text) return base;
    return `${base}?text=${encodeURIComponent(text)}`;
  };

  const openWhatsApp = (phone: string, agentPrefill?: string) => {
    const text = message.trim() || agentPrefill || "";
    trackWhatsAppClick("chat_button");
    window.open(makeHref(phone, text), "_blank", "noopener,noreferrer");
  };

  const positionClass =
    config.position === "bottom-left" ? "left-6" : "right-6";

  const now = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      // Just above the button (its own height and a gap).
      className={`fixed ${placementClassName ?? `bottom-[calc(var(--sf-whatsapp-bottom,5rem)+4.5rem)] ${positionClass}`} z-50 w-88 max-w-[calc(100vw-3rem)] overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5`}
      role="dialog"
      aria-label={`Chat with ${title} on WhatsApp`}
    >
      {/* Header — the store's own identity, not a generic WhatsApp mark */}
      <div
        className="flex items-center gap-3 px-4 py-3.5 text-white"
        style={{ backgroundColor: brand }}
      >
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white/15">
          {logo ? (
            <Image
              src={logo}
              alt=""
              fill
              sizes="40px"
              className="object-contain p-1"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-sm font-bold">
              {title.charAt(0).toUpperCase()}
            </span>
          )}
          {/* Online dot, mirroring WhatsApp's presence indicator */}
          <span
            className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2"
            style={{ backgroundColor: "#25D366", borderColor: brand }}
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-bold uppercase leading-tight tracking-wide">
            {title}
          </p>
          <p className="truncate text-[11px] leading-tight text-white/75">
            {note}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          className="shrink-0 rounded-full p-1 text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          <HiOutlineXMark className="h-5 w-5" />
        </button>
      </div>

      {/* Conversation area */}
      {/* Fixed height, not max-height: the typing bubble is shorter than the
          message that replaces it, so an auto-sized panel visibly jumps when
          the greeting lands. Reserving the space up front keeps it still. */}
      <div
        className="h-64 space-y-3 overflow-y-auto px-4 py-5"
        style={{ backgroundColor: "#ECE5DD", backgroundImage: CHAT_BG }}
      >
        {typing ? (
          <div
            className="w-fit rounded-lg rounded-tl-none bg-white px-3.5 py-3 shadow-sm"
            role="status"
            aria-label={`${title} is typing`}
          >
            <span className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-2 w-2 animate-bounce rounded-full bg-neutral-400"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </span>
          </div>
        ) : (
          <div className="max-w-[85%] animate-in fade-in slide-in-from-bottom-1 rounded-lg rounded-tl-none bg-white px-3 py-2 shadow-sm duration-300">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
              {title}
            </p>
            <p className="mt-1 text-sm leading-snug text-neutral-800">
              {intro}
            </p>
            <p className="mt-1 text-right text-[10px] text-neutral-400">
              {now}
            </p>
          </div>
        )}

        {/* Multi-agent stores choose a recipient here — held back until the
            greeting lands so the panel doesn't assemble itself backwards. */}
        {!typing && !singleAgent && agents.length > 0 ? (
          <div className="space-y-2 pt-1">
            {agents.map((a) => (
              <button
                key={`${a.phone}-${a.name}`}
                type="button"
                onClick={() => openWhatsApp(a.phone, a.prefill)}
                className="flex w-full items-center gap-3 rounded-lg bg-white px-3 py-2 text-left shadow-sm transition hover:bg-neutral-50"
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                  style={{ backgroundColor: brand }}
                >
                  {a.name.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-neutral-900">
                    {a.name}
                  </span>
                  {a.role ? (
                    <span className="block truncate text-[11px] text-neutral-500">
                      {a.role}
                    </span>
                  ) : null}
                </span>
              </button>
            ))}
          </div>
        ) : null}

        {agents.length === 0 ? (
          <p className="rounded-lg bg-white/80 px-3 py-2 text-xs text-neutral-500">
            No WhatsApp contact configured.
          </p>
        ) : null}
      </div>

      {/* Composer — only meaningful once there's a single known recipient */}
      {singleAgent ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            openWhatsApp(singleAgent.phone, singleAgent.prefill);
          }}
          className="flex items-center gap-2 border-t bg-white px-3 py-2.5"
        >
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message"
            aria-label="Your message"
            className="min-w-0 flex-1 rounded-full bg-neutral-100 px-4 py-2 text-base outline-none placeholder:text-neutral-400 focus:ring-2 focus:ring-emerald-500/40"
          />
          <button
            type="submit"
            aria-label={`Send message to ${singleAgent.name} on WhatsApp`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition hover:opacity-90"
            style={{ backgroundColor: "#25D366" }}
          >
            <IoSend className="h-4 w-4 translate-x-px" />
          </button>
        </form>
      ) : null}
    </div>
  );
}
