"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";

/**
 * "I've got it" (docs/deliveries/tracking.md, section 7): while a delivery
 * is out at a store that doesn't use the customer's code, the shopper can
 * say it arrived. One tap asks once more, so a stray tap doesn't close a
 * delivery that hasn't come.
 *
 * `onConfirm` resolves to an error message, or null when it worked.
 */
export function GotIt({
  onConfirm,
}: {
  onConfirm: () => Promise<string | null>;
}) {
  const [asking, setAsking] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setSending(true);
    setError(null);
    try {
      const failed = await onConfirm();
      if (failed) setError(failed);
      else setAsking(false);
    } catch {
      setError("Couldn't send that. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="rounded-xl border border-border p-5 md:p-6">
      <h2 className="font-heading text-base font-semibold">Got your order?</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {asking
          ? "Only confirm once it's in your hands."
          : "Let us know when it arrives."}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {asking ? (
          <>
            <Button
              size="lg"
              className="h-11"
              disabled={sending}
              onClick={confirm}
            >
              {sending ? "Sending…" : "Yes, I have it"}
            </Button>
            <Button
              variant="clean"
              size="lg"
              className="h-11"
              disabled={sending}
              onClick={() => {
                setAsking(false);
                setError(null);
              }}
            >
              Not yet
            </Button>
          </>
        ) : (
          <Button size="lg" className="h-11" onClick={() => setAsking(true)}>
            I&apos;ve got it
          </Button>
        )}
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </section>
  );
}
