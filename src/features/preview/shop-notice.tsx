"use client";

import {
  EXIT_PREVIEW_PARAM,
  HIDE_SAMPLES_COOKIE,
  PREVIEW_SECONDS,
} from "./preview-cookies";

const button =
  "inline-flex min-h-9 cursor-pointer items-center rounded-md border border-white/40 px-3 font-medium hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white";

/**
 * Across the top of a shop that hasn't opened, for everyone, and of the
 * merchant's private preview of their changes.
 */
export function ShopNotice({
  preview,
  unopened,
  samples,
  samplesHidden,
}: {
  preview: boolean;
  unopened: boolean;
  /** The page is showing sample products or services. */
  samples: boolean;
  samplesHidden: boolean;
}) {
  const setHidden = (hidden: boolean) => {
    document.cookie = `${HIDE_SAMPLES_COOKIE}=1; path=/; samesite=lax; max-age=${
      hidden ? PREVIEW_SECONDS : 0
    }`;
    window.location.reload();
  };

  return (
    <aside
      aria-label="About this shop"
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-neutral-900 px-4 py-2 font-sans text-[15px] leading-snug text-white md:px-8"
    >
      <p>
        {unopened ? (
          <>
            <strong className="font-semibold">
              This shop isn&rsquo;t open yet.
            </strong>{" "}
            You can look around, but you can&rsquo;t buy or book.
          </>
        ) : (
          <>
            <strong className="font-semibold">Preview.</strong> Only you can see
            these changes.
          </>
        )}
        {samples ? " Samples stand in for what hasn't been added yet." : null}
      </p>
      {preview ? (
        <div className="flex gap-2">
          {samples || samplesHidden ? (
            <button
              type="button"
              onClick={() => setHidden(!samplesHidden)}
              className={button}
            >
              {samplesHidden ? "Show samples" : "Hide samples"}
            </button>
          ) : null}
          {/* A full page load, so the server drops the preview. */}
          <a href={`/?${EXIT_PREVIEW_PARAM}=1`} className={button}>
            Exit preview
          </a>
        </div>
      ) : null}
    </aside>
  );
}
