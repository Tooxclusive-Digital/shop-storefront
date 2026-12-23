"use client";

import { useId, useState } from "react";
import type { FooterConfigV1 } from "@/config/types/footer.types";
import { useSubscribe } from "@/features/newsletter/lib/use-subscribe";
import { photoCorners } from "../../lib/styles";

/** Email sign-up: one field with its button inside, like the search. */
export function Newsletter({
  config,
}: {
  config: NonNullable<FooterConfigV1["newsletter"]>;
}) {
  const id = useId();
  const [email, setEmail] = useState("");
  const { subscribe, status, message, honeypotRef } = useSubscribe("footer");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await subscribe(email)) setEmail("");
  };

  return (
    <form onSubmit={submit} noValidate className="max-w-[380px]">
      <label htmlFor={id} className="text-[16px] font-bold">
        {config.title || "Emails from us"}
      </label>
      {config.description ? <p className="mt-1">{config.description}</p> : null}
      <div
        className={`mt-2.5 flex h-12 overflow-hidden bg-background text-foreground focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-current ${photoCorners}`}
      >
        <input
          id={id}
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={config.placeholder || "Your email"}
          aria-describedby={`${id}-status`}
          aria-invalid={status === "error" || undefined}
          className="min-w-0 flex-1 bg-transparent px-3.5 text-[16px] outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="cursor-pointer bg-accent px-4 font-bold text-accent-foreground disabled:opacity-50"
        >
          {config.ctaLabel || "Subscribe"}
        </button>
      </div>
      {/* Only bots fill this in. */}
      <input
        ref={honeypotRef}
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="absolute -left-[9999px] size-px opacity-0"
      />
      <p id={`${id}-status`} aria-live="polite" className="mt-2 min-h-6">
        {message}
      </p>
    </form>
  );
}
