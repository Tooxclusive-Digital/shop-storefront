import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import type { TeamSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { CallaTeamPage } from "@/themes/calla/team/team-page";
import { ClairTeamPage } from "@/themes/clair/pages/team-page";
import { isBookingTheme } from "@/themes/booking-themes";

// The page takes the homepage team section's title, so the nav, the
// section and the page all say the same thing.
function teamTitle(config: Awaited<ReturnType<typeof getStorefrontConfig>>) {
  const section = config.pages?.home?.sections?.find(
    (s): s is TeamSectionV1 => s.type === "team",
  );
  return section?.title || "Team";
}

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: { title: teamTitle(config) },
  });
}

export default async function TeamPage() {
  const config = await getStorefrontConfig();

  // Only the booking themes have a team to show.
  if (!isBookingTheme(config.meta?.themeKey)) return notFound();

  return config.meta?.themeKey === "clair" ? (
    <ClairTeamPage title={teamTitle(config)} />
  ) : (
    <CallaTeamPage title={teamTitle(config)} />
  );
}
