"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Info } from "lucide-react";
import type { MonogramPageConfigV1 } from "@/config/types/pages/Monogram/monogram-page.types";

type Showcase = NonNullable<MonogramPageConfigV1["showcase"]>;

/**
 * "See it on the linen" — the page's centrepiece.
 *
 * A single LSA product with the customer's own initials laid over it, so the
 * effect of style, thread colour and size is visible before they ever reach a
 * product page.
 *
 * Honest-by-construction: every option comes from config. When a style family
 * has a real stitch-out photograph we show that; where it doesn't, we show the
 * initials as plain type and SAY SO, because rendering a font and implying it
 * is embroidery misrepresents the product. If no styles are configured at all
 * the parent renders a "still in development" panel instead of this.
 */
export function MonogramShowcase({ showcase }: { showcase: Showcase }) {
  const styles = showcase.styles ?? [];
  const threads = showcase.threads ?? [];
  const sizes = showcase.sizes ?? [];
  const spots = showcase.spots ?? [];
  const product = showcase.product;

  /**
   * Initials and a full name are different products, not the same field with
   * a longer limit: a name is set on one line at a smaller size, and some
   * letterforms (an interlocking mark) only work with initials at all. So the
   * two modes keep separate values and separate caps.
   */
  const [mode, setMode] = React.useState<"initials" | "name">("initials");
  const [initials, setInitials] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [styleId, setStyleId] = React.useState(styles[0]?.id ?? "");
  const [threadId, setThreadId] = React.useState(threads[0]?.id ?? "");
  const [sizeId, setSizeId] = React.useState(
    sizes[Math.floor(sizes.length / 2)]?.id ?? sizes[0]?.id ?? "",
  );
  const [spotId, setSpotId] = React.useState(spots[0]?.id ?? "");

  const style = styles.find((s) => s.id === styleId) ?? styles[0];
  const thread = threads.find((t) => t.id === threadId) ?? threads[0];
  const size = sizes.find((s) => s.id === sizeId) ?? sizes[0];
  const spot = spots.find((s) => s.id === spotId) ?? spots[0];

  const nameSupported = (style?.maxNameCharacters ?? 0) > 0;
  const isName = mode === "name" && nameSupported;
  const cap = isName
    ? (style?.maxNameCharacters ?? 20)
    : (style?.maxCharacters ?? 3);
  const value = isName ? fullName : initials;

  // A tighter style must not leave over-long initials behind. Handled here
  // rather than in an effect to avoid a cascading render.
  const selectStyle = (nextId: string) => {
    const next = styles.find((s) => s.id === nextId);
    setStyleId(nextId);
    if (next?.maxCharacters) {
      setInitials((prev) => prev.slice(0, next.maxCharacters));
    }
    if (next?.maxNameCharacters) {
      setFullName((prev) => prev.slice(0, next.maxNameCharacters));
    } else {
      // This style can't carry a full name — fall back rather than leaving
      // the toggle in a state the style doesn't support.
      setMode("initials");
    }
  };

  const letters =
    value || (isName ? "Adaeze Bello".slice(0, cap) : "ABC".slice(0, cap));

  /** Relative scale so the sizes read as different. Display only. */
  const scale =
    sizes.length > 1
      ? 0.8 +
        (sizes.findIndex((s) => s.id === size?.id) / (sizes.length - 1)) * 0.5
      : 1;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
      {/* ---------- the product ---------- */}
      <div>
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-muted">
          {product?.image ? (
            <Image
              src={product.image.src}
              alt={product.image.alt ?? product.name}
              fill
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="object-cover"
            />
          ) : null}

          {/* Either the real stitch-out, or type plus an honest caveat. */}
          {style?.image ? (
            <Image
              src={style.image.src}
              alt={style.image.alt ?? `${style.name} monogram`}
              fill
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="pointer-events-none object-contain"
            />
          ) : (
            <span
              aria-hidden
              className="pointer-events-none absolute leading-none transition-all duration-500"
              style={{
                left: `${spot?.x ?? 50}%`,
                top: `${spot?.y ?? 62}%`,
                transform: `translate(-50%, -50%) rotate(${spot?.rotate ?? 0}deg)`,
                fontFamily:
                  style?.previewFontFamily ??
                  "var(--font-heading, Georgia, serif)",
                fontStyle: style?.previewItalic ? "italic" : undefined,
                color: thread?.hex ?? "currentColor",
                // A full name is longer, so it is set smaller than a
                // two-or-three letter mark at the same nominal size.
                fontSize: `${(isName ? 1.15 : 2.6) * scale * (spot?.scale ?? 1)}rem`,
                letterSpacing: isName
                  ? "0.02em"
                  : (style?.previewLetterSpacing ?? "0.04em"),
                whiteSpace: "nowrap",
                textShadow: thread?.needsBorder
                  ? "0 0 2px rgba(0,0,0,.35)"
                  : "0 0 3px rgba(255,255,255,.25)",
              }}
            >
              {letters}
            </span>
          )}

          {/* Marks the spot itself. The whole point for the client is seeing
              WHERE the mark sits, which a letterform alone doesn't convey on
              a dark garment. */}
          {spot ? (
            <span
              aria-hidden
              className="pointer-events-none absolute h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/50 transition-all duration-500"
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            />
          ) : null}
        </div>

        {spot?.hint ? (
          <p className="mt-2.5 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{spot.name}</span>
            {" — "}
            {spot.hint}
          </p>
        ) : null}

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
          {product?.name ? (
            <p className="text-sm text-muted-foreground">
              Shown on{" "}
              {product.href ? (
                <Link
                  href={product.href}
                  className="text-foreground underline underline-offset-2 hover:text-primary"
                >
                  {product.name}
                </Link>
              ) : (
                <span className="text-foreground">{product.name}</span>
              )}
            </p>
          ) : null}

          {!style?.image ? (
            <p className="text-xs text-muted-foreground">
              Indicative preview — not a photograph of the stitching.
            </p>
          ) : null}
        </div>
      </div>

      {/* ---------- the controls ---------- */}
      <div className="flex flex-col gap-6">
        <div>
          <span className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            What to embroider
          </span>

          {/* Two distinct products, so the choice comes before the input. */}
          <div
            role="radiogroup"
            aria-label="Embroider initials or a full name"
            className="mb-3 flex flex-wrap gap-2"
          >
            {(["initials", "name"] as const).map((mOpt) => {
              // Reflect the CHOSEN mode, not the resolved one. Deriving this
              // from isName meant that on an initials-only style, clicking
              // "Full name" set the mode but left "Initials" highlighted — the
              // button looked dead.
              const active = mode === mOpt;
              const unsupportedHere = mOpt === "name" && !nameSupported;
              return (
                <button
                  key={mOpt}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setMode(mOpt);
                    // Choosing "Full name" on an initials-only style moves to
                    // the first style that can carry one, rather than doing
                    // nothing.
                    if (mOpt === "name" && !nameSupported) {
                      const fallback = styles.find(
                        (st) => (st.maxNameCharacters ?? 0) > 0,
                      );
                      if (fallback) setStyleId(fallback.id);
                    }
                  }}
                  title={
                    unsupportedHere
                      ? `${style?.name} is initials-only — we'll switch you to a style that takes a full name`
                      : undefined
                  }
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-foreground hover:border-foreground/50"
                  }`}
                >
                  {mOpt === "initials" ? "Initials" : "Full name"}
                </button>
              );
            })}
          </div>

          <input
            id="monogram-text"
            aria-label={isName ? "Full name" : "Your initials"}
            value={value}
            onChange={(e) => {
              // A name keeps spaces and normal capitalisation; initials are
              // letters only, forced upper case.
              const next = isName
                ? e.target.value.replace(/[^a-zA-Z\s'-]/g, "").slice(0, cap)
                : e.target.value
                    .replace(/[^a-zA-Z]/g, "")
                    .toUpperCase()
                    .slice(0, cap);
              if (isName) setFullName(next);
              else setInitials(next);
            }}
            placeholder={isName ? "Adaeze Bello" : "ABC".slice(0, cap)}
            maxLength={cap}
            className={`h-12 w-full rounded-md border-input bg-muted px-4 text-base text-foreground outline-none focus:border-foreground ${
              isName ? "" : "uppercase tracking-[0.3em]"
            }`}
          />

          <p className="mt-1.5 text-sm text-muted-foreground">
            {isName
              ? `Up to ${cap} characters, set on one line.`
              : style?.name
                ? `${style.name} is drawn for ${cap} letter${cap === 1 ? "" : "s"}.`
                : `Up to ${cap} letters.`}
          </p>
        </div>

        {styles.length > 1 ? (
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Style
            </span>
            <div className="flex flex-wrap gap-2">
              {styles.map((s) => {
                const active = s.id === style?.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => selectStyle(s.id)}
                    aria-pressed={active}
                    className={`flex flex-1 basis-32 flex-col items-center gap-1.5 rounded-xl border px-3 py-3 transition-all ${
                      active
                        ? "border-foreground bg-muted"
                        : "border-border bg-background hover:border-foreground/50"
                    }`}
                  >
                    {/* The swatch shows the actual letterform — naming a
                        style without showing it is useless on this page. */}
                    <span
                      className="text-3xl leading-none text-foreground"
                      style={{
                        fontFamily: s.previewFontFamily,
                        letterSpacing: s.previewLetterSpacing,
                      }}
                    >
                      {isName
                        ? "Abc"
                        : (initials || "ABC").slice(0, s.maxCharacters ?? 3)}
                    </span>
                    <span
                      className={`text-sm ${
                        active
                          ? "font-medium text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {s.name}
                    </span>
                  </button>
                );
              })}
            </div>
            {style?.description ? (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {style.description}
              </p>
            ) : null}
          </div>
        ) : null}

        {threads.length ? (
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Thread
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {threads.map((t) => {
                const active = t.id === thread?.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThreadId(t.id)}
                    aria-label={t.name}
                    aria-pressed={active}
                    title={t.name}
                    className={`h-9 w-9 rounded-full transition-shadow ${
                      active
                        ? "ring-2 ring-primary ring-offset-2"
                        : "ring-1 ring-border hover:ring-foreground/40"
                    }`}
                    style={{ backgroundColor: t.hex }}
                  />
                );
              })}
              {thread?.name ? (
                <span className="ml-1 text-sm text-muted-foreground">
                  {thread.name}
                </span>
              ) : null}
            </div>
          </div>
        ) : null}

        {spots.length > 1 ? (
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Placement
            </span>
            <div className="flex flex-wrap gap-2">
              {spots.map((sp) => {
                const active = sp.id === spot?.id;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setSpotId(sp.id)}
                    aria-pressed={active}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background text-foreground hover:border-foreground/50"
                    }`}
                  >
                    {sp.name}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {sizes.length ? (
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Size
            </span>
            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => {
                const active = s.id === size?.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSizeId(s.id)}
                    aria-pressed={active}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background text-foreground hover:border-foreground/50"
                    }`}
                  >
                    {s.name}
                    {s.detail ? (
                      <span
                        className={`ml-1.5 ${
                          active ? "opacity-70" : "text-muted-foreground"
                        }`}
                      >
                        {s.detail}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {showcase.pendingNote ? (
          <p className="flex items-start gap-2.5 rounded-md bg-muted p-3.5 text-sm leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {showcase.pendingNote}
          </p>
        ) : null}
      </div>
    </div>
  );
}
