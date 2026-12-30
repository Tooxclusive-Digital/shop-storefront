export const dynamic = "force-dynamic";
export const revalidate = 0;

import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AppProviders } from "@/shared/providers/app-providers";
import { AuthProvider } from "@/shared/providers/auth-provider";
import { QueryProvider } from "@/shared/providers/query-provider";
import { Suspense } from "react";
import { cookies } from "next/headers";
import ScrollToTop from "@/shared/ui/scroll-to-top";
import { AnalyticsTagLoader } from "@/shared/analytics/analytics-tag-loader";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { ThemeProvider } from "@/config/theme/ThemeProvider";
import { GoogleFontsLink } from "@/config/theme/GoogleFontsLink";
import { getTheme } from "@/themes/registry";
import { ThemeClient } from "@/themes/theme-client";
import { QuoteSheet } from "@/features/quote/ui/quote-sheet";
import { StoreChat } from "@/features/chat/ui/store-chat";
import { teamIconOf } from "@/features/chat/team-icon";
import { Toaster } from "@/shared/ui/sonner";
import { RuntimeConfigHydrator } from "@/config/runtime/RuntimeConfigHydrator";
import { getStorefrontAnalyticsIntegrations } from "@/features/integrations/actions/get-analytics-integrations";
import AnalyticsScripts from "@/features/integrations/ui/analytics-scripts";
import { hasPolicyContent } from "@/features/policies/lib/resolve-policy-content";
import { SystemPageClient } from "@/features/not-found/store-not-found-client";
import { DISPLAY_CURRENCY_COOKIE } from "@/features/display-currency/display-currency";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { AnnouncementLayer } from "@/features/announcements/ui/announcement-layer";
import { AnnouncementBar } from "@/features/announcements/ui/announcement-bar";
import { THEMES_WITH_TOP_BAR } from "@/features/announcements/lib/announcements";
import { ShopNotice } from "@/features/preview/shop-notice";
import { HIDE_SAMPLES_COOKIE } from "@/features/preview/preview-cookies";
import { isEditMode } from "@/features/edit-mode/edit-mode";
import { EditBridge } from "@/features/edit-mode/edit-bridge";
import { Part } from "@/features/edit-mode/part";
import { LeavePausedShop } from "@/features/preview/leave-paused-shop";

// Self-hosted (the variable latin files from Google Fonts, in ./fonts)
// rather than next/font/google, which fetched them from Google at build
// time: Turbopack couldn't always parse what Google sent back ("next/font/
// google queries have exactly one entry"), failing CI and Railway builds
// at random.
const montserrat = localFont({
  src: "./fonts/montserrat-latin-variable.woff2",
  weight: "100 900",
  variable: "--font-montserrat",
  display: "swap",
});

const dosis = localFont({
  src: "./fonts/dosis-latin-variable.woff2",
  weight: "200 800",
  variable: "--font-dosis",
  display: "swap",
});

/**
 * The store's name, icons and share image for every page. Pages that set
 * their own metadata (products, collections, blog…) override this; the
 * rest (search, cart, account, checkout…) would otherwise carry no store
 * branding at all, and a link to them on WhatsApp showed SalesCenta's
 * icon. "Store not found" and maintenance pages are SalesCenta's own.
 */
export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();
  if (config.ui?.systemPage) {
    return {
      title: "SalesCenta",
      icons: { icon: "/images/logo/salescenta-favicon.ico" },
    };
  }
  return buildMetadata({ globalSeo: config.seo });
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const config = await getStorefrontConfig();
  const integrations = await getStorefrontAnalyticsIntegrations();
  const jar = await cookies();
  const displayCurrency = jar.get(DISPLAY_CURRENCY_COOKIE)?.value ?? null;

  const isSystemPage = !!config.ui?.systemPage;
  // Offline, on a page that still opens (an invoice, an order): that page
  // alone, with no way into the shop.
  const paused = !!config.meta?.paused;
  const showsShop = !isSystemPage && !paused;
  // The merchant looking at their own shop isn't a visit.
  const counts = !isSystemPage && !config.meta?.preview;
  // Inside the customiser, where clicking a part opens it for changes.
  const editing = await isEditMode(config);
  const theme = getTheme(config);
  const { SiteHeaderSwitch, SiteFooterSwitch } = theme;
  // Top bar messages from Announcements, for a theme without a bar.
  const sharedBar =
    !THEMES_WITH_TOP_BAR.has(theme.key) &&
    config.header?.topBar?.fromAnnouncements
      ? config.header.topBar.slides
      : null;

  return (
    <html lang="en">
      <head>
        <GoogleFontsLink theme={config.theme} />
        {/* Not open yet: search engines stay out until it is. */}
        {config.meta?.unopened && <meta name="robots" content="noindex" />}
      </head>
      <body
        className={`${montserrat.variable} ${dosis.variable} antialiased min-h-dvh flex flex-col`}
      >
        <ThemeProvider theme={config.theme} />

        <AuthProvider>
          <AppProviders config={config} displayCurrency={displayCurrency}>
            <QueryProvider>
              <ThemeClient themeKey={theme.key}>
                {editing && <EditBridge />}
                {!isSystemPage &&
                  !editing &&
                  (config.meta?.preview || config.meta?.unopened) && (
                    <ShopNotice
                      preview={!!config.meta.preview}
                      unopened={!!config.meta.unopened}
                      samples={config.meta.samples === "marked"}
                      samplesHidden={jar.has(HIDE_SAMPLES_COOKIE)}
                    />
                  )}
                {paused && <LeavePausedShop />}
                {counts && (
                  <Suspense fallback={null}>
                    <AnalyticsTagLoader />
                  </Suspense>
                )}
                {counts && (
                  <AnalyticsScripts
                    integrations={integrations}
                    privacyHref={
                      !paused && hasPolicyContent("privacy", config)
                        ? "/policies/privacy-policy"
                        : undefined
                    }
                  />
                )}

                {showsShop && <QuoteSheet />}
                {showsShop && !editing && (
                  <StoreChat
                    teamIcon={teamIconOf(config)}
                    whatsapp={config.footer?.whatsapp}
                    storeName={config.store?.name}
                    storeLogoUrl={config.theme?.assets?.logoUrl}
                  />
                )}
                {showsShop && sharedBar && (
                  <Part name={editing && "announcements"}>
                    <AnnouncementBar slides={sharedBar} />
                  </Part>
                )}
                {showsShop && (
                  <Part name={editing && "header"}>
                    <SiteHeaderSwitch config={config} />
                  </Part>
                )}
                {showsShop && !editing && (
                  <AnnouncementLayer
                    announcements={config.ui?.announcements ?? []}
                    themeNewsletter={config.pages?.newsletterPopup}
                    logoUrl={config.theme?.assets?.logoUrl}
                    storeName={config.store?.name}
                  />
                )}
                <RuntimeConfigHydrator config={config} />

                <main className="flex-1">
                  <ScrollToTop />
                  {isSystemPage ? (
                    <SystemPageClient config={config} />
                  ) : (
                    children
                  )}
                </main>

                {showsShop && (
                  <Part name={editing && "footer"}>
                    <SiteFooterSwitch config={config} />
                  </Part>
                )}
                <Toaster position="top-right" />
              </ThemeClient>
            </QueryProvider>
          </AppProviders>
        </AuthProvider>
      </body>
    </html>
  );
}
