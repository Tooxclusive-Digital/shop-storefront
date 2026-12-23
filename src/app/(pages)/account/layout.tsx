// app/account/layout.tsx
import * as React from "react";
import { auth } from "@/lib/auth/auth";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { AccountClient } from "@/features/Account/core/ui/account-client";
import { AccountSignedOut } from "@/features/Account/core/ui/account-signed-out";
import { Metadata } from "next";
import { isBookingTheme } from "@/themes/booking-themes";
import { buildMetadata } from "@/shared/seo/build-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.account?.pages?.account?.seo,
  });
}

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const config = await getStorefrontConfig();

  if (!session) {
    return (
      <AccountSignedOut forBookings={isBookingTheme(config.meta?.themeKey)} />
    );
  }

  return (
    <div data-page="account" className="bg-gray-100 min-h-screen">
      <AccountClient config={config.pages?.account?.pages?.account}>
        {children}
      </AccountClient>
    </div>
  );
}
