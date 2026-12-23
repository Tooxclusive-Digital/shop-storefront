"use client";

/**
 * On a phone, the price and the button stay at the bottom of the screen
 * while the shopper reads. It must be the last child of what it belongs
 * to: it lets go at the end of that, so it never covers the footer.
 */
export function BuyBar({
  price,
  summary,
  children,
}: {
  price: React.ReactNode;
  /** What is picked, or what still needs to be. */
  summary?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="sticky bottom-0 z-30 flex items-center gap-4 border-t border-border bg-background px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] md:px-8 lg:hidden">
      {/* Keeps the shop's chat button above the bar. */}
      <style>{`@media (max-width: 63.99rem) { :root { --sf-chat-fab-bottom: 5.5rem; } }`}</style>
      <div className="min-w-0 text-[16px] leading-[1.3]">
        <p className="truncate font-medium">{price}</p>
        {summary ? (
          <p className="truncate text-[15px] text-muted-foreground">
            {summary}
          </p>
        ) : null}
      </div>
      <div className="ml-auto w-[54%] shrink-0">{children}</div>
    </div>
  );
}
