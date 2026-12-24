/** Both chat buttons, the assistant's and WhatsApp's. */
const LIFTS = ["--sf-chat-fab-bottom", "--sf-whatsapp-bottom"];
const GAP = 16;

/**
 * For the `ref` of anything fixed along the bottom of the screen: the chat
 * button floats in the same corner, so it's held clear of it for as long
 * as it is there.
 */
export function liftChatButton(el: HTMLElement | null) {
  if (!el) return;
  const root = document.documentElement.style;
  const lift = () => {
    const from = parseFloat(getComputedStyle(el).bottom) || 0;
    const above = `${from + el.offsetHeight + GAP}px`;
    LIFTS.forEach((name) => root.setProperty(name, above));
  };
  const watch = new ResizeObserver(lift);
  watch.observe(el);
  return () => {
    watch.disconnect();
    LIFTS.forEach((name) => root.removeProperty(name));
  };
}
