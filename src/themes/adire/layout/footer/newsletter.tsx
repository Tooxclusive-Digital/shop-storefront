"use client";

import { useId, useState } from "react";
import type { FooterConfigV1 } from "@/config/types/footer.types";
import { useSubscribe } from "@/features/newsletter/lib/use-subscribe";

/** Email sign-up: one underlined field with its button on the line. */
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
      <label htmlFor={id} className="font-medium">
        {config.title || "Emails from us"}
      </label>
      {config.description ? (
        <p id={`${id}-about`} className="mt-1 text-muted-foreground">
          {config.description}
        </p>
      ) : null}
      <div className="mt-2 flex items-center border-b border-foreground">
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
          className="h-12 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="h-12 cursor-pointer pl-4 font-medium underline-offset-[5px] hover:underline disabled:opacity-50"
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
      <p
        id={`${id}-status`}
        aria-live="polite"
        className={`mt-2 min-h-6 text-[15px] ${status === "error" ? "text-destructive" : ""}`}
      >
        {message}
      </p>
    </form>
  );
}
