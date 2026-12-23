// How the top of a product's page and a set's page are laid out.
import { container } from "../lib/styles";

export const page = "text-[15px] leading-[1.45] text-foreground";

/** The page beside its buying panel. On a phone every part finds its own place. */
export const columns = `${container} flex flex-col lg:mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_344px] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1fr)_416px] xl:gap-10`;

/** The photos beside the name and the facts, on a wide enough screen. */
export const top =
  "max-lg:contents xl:grid xl:grid-cols-[minmax(0,1.95fr)_minmax(0,1fr)] xl:gap-8";

/** Edge to edge on a phone. */
export const bleed = "max-lg:order-1 max-lg:-mx-3.5 md:max-lg:-mx-6";
