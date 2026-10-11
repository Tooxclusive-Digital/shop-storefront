import type { StorefrontConfigV1 } from "@/config/types/types";

/** The store's WhatsApp chat number as a wa.me link, as the order page uses. */
export function storeWhatsAppUrl(
  config: StorefrontConfigV1 | undefined,
): string | null {
  const chat = config?.footer?.whatsapp;
  const phone = chat?.enabled ? chat.agents?.[0]?.phone : null;
  return phone ? `https://wa.me/${phone.replace(/\D/g, "")}` : null;
}

/** A speech bubble, drawn in the text colour (not the green logo). */
export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z" />
    </svg>
  );
}
