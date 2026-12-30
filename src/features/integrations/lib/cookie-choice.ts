import { useSyncExternalStore } from "react";

/** What the shopper answered to the cookie banner; null until they do. */
export type CookieChoice = "accepted" | "declined" | null;

const KEY = "sf-cookie-choice";
const listeners = new Set<() => void>();

/** Holds the answer where storage can't be used, for this page load. */
let remembered: CookieChoice = null;

export function readCookieChoice(): CookieChoice {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "accepted" || saved === "declined") return saved;
    return remembered;
  } catch {
    return remembered;
  }
}

/** Null asks again. */
export function saveCookieChoice(choice: CookieChoice) {
  remembered = choice;
  try {
    if (choice) window.localStorage.setItem(KEY, choice);
    else window.localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Answered in another tab.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Null on the server and the first client render. */
export function useCookieChoice(): CookieChoice {
  return useSyncExternalStore(subscribe, readCookieChoice, () => null);
}
