import { Suspense } from "react";
import { SearchPageClient } from "@/features/Search/ui/search-page-client";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search Products | Serene",
  description:
    "Search our full range of hospitality products including bedding, bath essentials, and commercial furnishings.",
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: "/search",
  },
};

export default function Page() {
  // SearchPageClient reads useSearchParams to seed its query — needs its
  // own Suspense boundary so it doesn't opt the whole route out of static
  // rendering (see shop/page.tsx for the same pattern).
  return (
    <Suspense fallback={null}>
      <SearchPageClient />
    </Suspense>
  );
}
