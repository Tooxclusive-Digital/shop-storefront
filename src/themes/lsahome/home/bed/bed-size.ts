"use client";

import { useSyncExternalStore } from "react";
import { normOption } from "@/features/Products/lib/variant-options";

/** Width and length in cm, and roughly in feet as shoppers ask for them. */
export const BED_SIZES = [
  { name: "Twin", width: 91, length: 190, feet: "3 × 6 ft" },
  { name: "Full", width: 122, length: 190, feet: "4 × 6 ft" },
  { name: "Queen", width: 152, length: 190, feet: "5 × 6 ft" },
  { name: "King", width: 183, length: 190, feet: "6 × 6 ft" },
  { name: "Cal King", width: 213, length: 190, feet: "7 × 6 ft" },
  { name: "Grand King", width: 213, length: 213, feet: "7 × 7 ft" },
] as const;

export type BedSize = (typeof BED_SIZES)[number];

/** Where a first visit starts: the size most beds are. */
const USUAL: BedSize = BED_SIZES[3];
const KEY = "lsahome-bed-size";

const sizeNamed = (name?: string | null) =>
  BED_SIZES.find((s) => s.name === name) ?? null;

/**
 * One size for every section of the homepage, kept in this browser so the
 * next visit starts on it. Sections are separate settings in the page, so
 * it is shared from here rather than passed down.
 */
let picked: BedSize | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());

const read = () => {
  if (!picked) {
    try {
      picked = sizeNamed(window.localStorage.getItem(KEY));
    } catch {
      // Storage switched off: the size lasts until the page is left.
    }
    picked ??= USUAL;
  }
  return picked;
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  const fromAnotherTab = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    picked = sizeNamed(event.newValue) ?? USUAL;
    tell();
  };
  window.addEventListener("storage", fromAnotherTab);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", fromAnotherTab);
  };
};

export const pickBedSize = (size: BedSize) => {
  picked = size;
  try {
    window.localStorage.setItem(KEY, size.name);
  } catch {
    // As above.
  }
  tell();
};

export const useBedSize = () =>
  useSyncExternalStore(subscribe, read, () => USUAL);

/**
 * A size as products spell it: "Cal-King", "cal king" and "Cal King" are
 * one, and a duvet's "Grand" is the Grand King.
 */
export const sizeKey = (size?: string | null) => {
  const key = normOption(size).replace(/[^a-z0-9]/g, "");
  return key === "grand" ? "grandking" : key;
};

/** Puts the size into a text written with "{size}". */
export const inSize = (text: string, size: BedSize) =>
  text.replaceAll("{size}", size.name);
