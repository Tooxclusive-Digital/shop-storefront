import type {
  StorefrontService,
  StorefrontServiceCategory,
} from "@/features/Services/types/services";
import { groupServices } from "@/themes/calla/services/services-menu";

/**
 * The shop's services with one from each category in turn, so the first few
 * aren't all one kind.
 */
export function oneOfEach(
  services: StorefrontService[],
  categories: StorefrontServiceCategory[],
  /** The most from any one category. */
  most?: number,
): StorefrontService[] {
  const groups = groupServices(services, categories).map((g) =>
    g.items.slice(0, most || undefined),
  );
  return Array.from(
    { length: Math.max(0, ...groups.map((g) => g.length)) },
    (_, i) => groups.flatMap((g) => g[i] ?? []),
  ).flat();
}
