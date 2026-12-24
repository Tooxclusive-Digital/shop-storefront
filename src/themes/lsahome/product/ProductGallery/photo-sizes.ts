/**
 * The two sizes the gallery loads its photos at. The full-screen view uses
 * the same two, so it opens on files the browser already has: the server
 * makes each size the first time it is asked for, which takes a second or
 * more for a large one.
 */
export const PHOTO_SIZES = "(min-width: 1024px) 55vw, 100vw";
export const THUMB_SIZES = "64px";
