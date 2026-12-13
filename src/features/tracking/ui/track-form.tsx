"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { tidyTrackingCode } from "../helper/tracking-code";

/** One box: the tracking number from the order email. */
export function TrackForm({
  initialCode = "",
  error: initialError = null,
}: {
  initialCode?: string;
  /** Why the last number didn't open, e.g. not found. */
  error?: string | null;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialCode);
  const [error, setError] = useState<string | null>(initialError);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = tidyTrackingCode(value);
    if (!code) {
      setError("A tracking number has 8 letters and numbers, like 7KQ4-M9XP.");
      return;
    }
    setError(null);
    router.push(`/track/${code}`);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 md:py-24">
      <h1 className="text-center font-heading text-3xl font-semibold tracking-tight">
        Track your order
      </h1>
      <p className="mt-3 text-center text-muted-foreground">
        Your tracking number is on your order email.
      </p>
      <form onSubmit={submit} noValidate className="mt-8 space-y-3">
        <Label htmlFor="tracking-number">Tracking number</Label>
        <Input
          id="tracking-number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="7KQ4-M9XP"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "tracking-number-error" : undefined}
          className="uppercase tracking-wide"
        />
        {error ? (
          <p
            id="tracking-number-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}
        <Button type="submit" size="lg" className="h-11 w-full">
          Track
        </Button>
      </form>
    </div>
  );
}
