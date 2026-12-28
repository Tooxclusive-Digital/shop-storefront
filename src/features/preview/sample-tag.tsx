/** Marks a product or service that belongs to the theme's sample shop. */
export function SampleTag({
  of: item,
  inline,
}: {
  of?: { is_sample?: boolean } | null;
  /** Beside a name, rather than on the corner of a photo. */
  inline?: boolean;
}) {
  if (!item?.is_sample) return null;
  return (
    <span
      className={`rounded bg-neutral-900 px-2 py-0.5 font-sans text-[13px] leading-normal font-medium tracking-normal text-white normal-case ${
        inline
          ? "ml-2 inline-block align-middle"
          : "pointer-events-none absolute bottom-2 left-2 z-10"
      }`}
    >
      Sample
    </span>
  );
}
