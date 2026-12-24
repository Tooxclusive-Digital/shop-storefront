/** Both chat buttons, the assistant's and WhatsApp's. */
const LIFTS = ["--sf-chat-fab-bottom", "--sf-whatsapp-bottom"];
const GAP = 16;

/** Everything along the bottom of the screen at the moment. */
const bars = new Set<HTMLElement>();

function lift() {
  const root = document.documentElement.style;
  // One hidden at this width takes no room.
  const tops = [...bars]
    .filter((el) => el.offsetHeight > 0)
    .map(
      (el) => (parseFloat(getComputedStyle(el).bottom) || 0) + el.offsetHeight,
    );
  LIFTS.forEach((name) =>
    tops.length
      ? root.setProperty(name, `${Math.max(...tops) + GAP}px`)
      : root.removeProperty(name),
  );
}

/**
 * For the `ref` of anything fixed along the bottom of the screen: the chat
 * button floats in the same corner, so it's held clear of the highest of
 * them for as long as one is there.
 */
export function liftChatButton(el: HTMLElement | null) {
  if (!el) return;
  bars.add(el);
  const watch = new ResizeObserver(lift);
  watch.observe(el);
  // One can come down when another under it goes.
  el.addEventListener("transitionend", lift);
  return () => {
    watch.disconnect();
    el.removeEventListener("transitionend", lift);
    bars.delete(el);
    lift();
  };
}
