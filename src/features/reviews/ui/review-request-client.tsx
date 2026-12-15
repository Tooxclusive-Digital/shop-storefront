"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HiMiniStar, HiOutlineStar } from "react-icons/hi2";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import type { ReviewRequestView } from "../types/review-request";
import { VerifiedBuyer } from "./verified-buyer";

type Draft = { rating: number; review: string };

const keyOf = (i: ReviewRequestView["items"][number]) =>
  i.serviceId ?? i.productId ?? i.name;

function formatDate(raw: string | null) {
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

function StarPicker({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value;
  return (
    <div
      className="flex"
      role="radiogroup"
      aria-label={`Rate ${label}`}
      onMouseLeave={() => setHover(null)}
    >
      {Array.from({ length: 5 }).map((_, i) => {
        const n = i + 1;
        const Icon = n <= shown ? HiMiniStar : HiOutlineStar;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            className="p-1"
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
          >
            <Icon className="size-8 text-yellow-400" />
          </button>
        );
      })}
    </div>
  );
}

/**
 * A review link's page: one star rating (and optional words) for each
 * thing bought, signed with the customer's name. Sent reviews go live
 * straight away as "Verified buyer"; opening the link again edits them.
 */
export function ReviewRequestClient({
  token,
  initial,
}: {
  token: string;
  initial: ReviewRequestView;
}) {
  const [view, setView] = useState(initial);
  const [name, setName] = useState(initial.name);
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(
      initial.items.map((i) => [
        keyOf(i),
        { rating: i.review?.rating ?? 0, review: i.review?.review ?? "" },
      ]),
    ),
  );
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const when = formatDate(view.date);
  const isBooking = view.kind === "appointment";
  const many = view.items.length > 1;

  if (view.expired) {
    return (
      <Centered>
        <h1 className="text-2xl font-semibold">This review link has expired</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Links last 60 days. If you’d still like to leave a review, reply to
          the email it came in and {view.storeName || "the store"} can send a
          new one.
        </p>
      </Centered>
    );
  }

  if (done) {
    return (
      <Centered>
        <h1 className="text-2xl font-semibold">Thank you!</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {many ? "Your reviews are" : "Your review is"} now on{" "}
          {view.storeName || "the store"}’s site. You can come back to this link
          to change {many ? "them" : "it"}.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="outline" onClick={() => setDone(false)}>
            Edit
          </Button>
          <Button asChild>
            <Link href="/">Back to the shop</Link>
          </Button>
        </div>
      </Centered>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const reviews = view.items
      .map((i) => ({ item: i, draft: drafts[keyOf(i)] }))
      .filter(({ draft }) => draft && draft.rating > 0)
      .map(({ item, draft }) => ({
        ...(item.serviceId
          ? { serviceId: item.serviceId }
          : { productId: item.productId ?? undefined }),
        rating: draft.rating,
        review: draft.review.trim() || undefined,
      }));

    if (!reviews.length) {
      setError(
        many ? "Give at least one a star rating." : "Pick a star rating.",
      );
      return;
    }
    if (!name.trim()) {
      setError("Add your name.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch(
        `/api/review-request/${encodeURIComponent(token)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim(), reviews }),
        },
      );
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setError(json?.message ?? "Couldn’t send your review. Try again.");
        return;
      }
      if (json) setView(json as ReviewRequestView);
      setDone(true);
      window.scrollTo({ top: 0 });
    } catch {
      setError(
        "Couldn’t send your review. Check your connection and try again.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-xl px-5 py-12 md:py-16">
      <div className="text-center">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {[isBooking ? view.reference : `Order ${view.reference}`, when]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <h1 className="mt-2 text-2xl font-semibold md:text-3xl">
          How did we do?
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isBooking
            ? `Tell other people how your visit to ${view.storeName || "us"} went.`
            : `Rate what you bought from ${view.storeName || "us"}. ${many ? "Skip anything you’d rather not review." : ""}`}
        </p>
      </div>

      <form onSubmit={submit} className="mt-10 space-y-8">
        <ul className="divide-y border-y">
          {view.items.map((item) => {
            const k = keyOf(item);
            const d = drafts[k] ?? { rating: 0, review: "" };
            const set = (patch: Partial<Draft>) =>
              setDrafts((prev) => ({ ...prev, [k]: { ...d, ...patch } }));
            return (
              <li key={k} className="space-y-3 py-6">
                <div className="flex items-center gap-4">
                  {item.imageUrl ? (
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-muted">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="min-w-0">
                    <p className="font-medium">{item.name}</p>
                    <StarPicker
                      value={d.rating}
                      onChange={(rating) => set({ rating })}
                      label={item.name}
                    />
                  </div>
                </div>
                {d.rating > 0 && (
                  <Textarea
                    value={d.review}
                    onChange={(e) => set({ review: e.target.value })}
                    maxLength={2000}
                    placeholder="What did you think? (optional)"
                    className="min-h-24"
                    aria-label={`Your review of ${item.name}`}
                  />
                )}
              </li>
            );
          })}
        </ul>

        <div className="space-y-1.5">
          <Label htmlFor="review-name">Your name</Label>
          <Input
            id="review-name"
            value={name}
            maxLength={80}
            onChange={(e) => setName(e.target.value)}
            placeholder="As it should show with your review"
          />
          <p className="flex flex-wrap items-center gap-x-1 text-xs text-muted-foreground">
            Shown with your review, marked <VerifiedBuyer />
          </p>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" className="w-full" disabled={sending}>
          {sending ? "Sending…" : many ? "Send reviews" : "Send review"}
        </Button>
      </form>
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="max-w-md text-center">{children}</div>
    </div>
  );
}
