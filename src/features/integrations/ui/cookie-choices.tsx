"use client";

import { saveCookieChoice, useCookieChoice } from "../lib/cookie-choice";

/** On the privacy policy: shows the answer given and asks again. */
export function CookieChoices() {
  const choice = useCookieChoice();
  if (!choice) return null;

  return (
    <p className="text-sm text-muted-foreground">
      You {choice} analytics and advertising cookies.{" "}
      <button
        type="button"
        className="underline underline-offset-4 hover:text-foreground"
        onClick={() => {
          saveCookieChoice(null);
          // Tools already running only stop with a fresh page.
          window.location.reload();
        }}
      >
        Change
      </button>
    </p>
  );
}
