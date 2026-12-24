"use client";

import { useSyncExternalStore } from "react";
import { BED_SIZES, type BedSize } from "./bed-sizes";

export { BED_SIZES, sizeKey, type BedSize } from "./bed-sizes";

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

/** Puts the size into a text written with "{size}". */
export const inSize = (text: string, size: BedSize) =>
  text.replaceAll("{size}", size.name);
