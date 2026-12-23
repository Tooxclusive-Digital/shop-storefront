import Link from "next/link";
import type { BundleSelectionSnapshot } from "@/store/cartSlice";

/** What is in a set in the bag: each piece with the options picked for it. */
export function SetPieces({
  pieces,
  onLeave,
}: {
  pieces: BundleSelectionSnapshot[];
  /** Before a link in it opens. */
  onLeave?: () => void;
}) {
  if (!pieces.length) return null;

  return (
    <ul className="mt-1 space-y-1 text-muted-foreground">
      {pieces.map((piece, i) => {
        const name = piece.componentName ?? "Item";
        const options = Object.values(piece.attributes ?? {}).filter(Boolean);
        const count = piece.quantity ?? 1;
        return (
          <li key={`${piece.componentProductId}-${i}`}>
            {count > 1 ? `${count} × ` : ""}
            {piece.componentSlug ? (
              <Link
                href={`/products/${piece.componentSlug}`}
                onClick={onLeave}
                className="underline-offset-4 hover:text-foreground hover:underline"
              >
                {name}
              </Link>
            ) : (
              name
            )}
            {options.length ? `: ${options.join(", ")}` : ""}
          </li>
        );
      })}
    </ul>
  );
}
