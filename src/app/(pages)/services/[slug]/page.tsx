import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getServiceBySlug,
  listServiceAddons,
  listServiceCategories,
} from "@/features/Services/actions/services";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { ServiceBookingClient } from "@/features/Services/ui/service-booking-client";
import { CallaServicePage } from "@/themes/calla/services/service-page";
import { ClairServicePage } from "@/themes/clair/services/service-page";
import { getBookingProfile } from "@/features/Services/actions/booking-profile";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [config, service] = await Promise.all([
    getStorefrontConfig(),
    getServiceBySlug(slug),
  ]);

  if (!service) {
    return { title: "Service not found", robots: { index: false, follow: false } };
  }

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: {
      title: service.name,
      description: service.description ?? undefined,
      ogImage: service.imageUrl
        ? { url: service.imageUrl, alt: service.name }
        : config.seo?.ogImage,
    },
  });
}

export default async function ServiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ with?: string }>;
}) {
  const [{ slug }, { with: withId }] = await Promise.all([
    params,
    searchParams,
  ]);
  const [service, addons, config, profile] = await Promise.all([
    getServiceBySlug(slug),
    listServiceAddons(),
    getStorefrontConfig(),
    getBookingProfile(),
  ]);

  if (!service || !service.isActive) return notFound();

  // The people who do this service, for "Who would you like?".
  const staff = (profile?.team ?? []).filter((m) =>
    m.serviceIds.includes(service.id),
  );

  if (config.meta?.themeKey === "clair") {
    return (
      <ClairServicePage
        service={service}
        addons={addons}
        categories={await listServiceCategories()}
        storeName={config.store.name}
        terms={config.pages?.services?.bookingTerms}
        staff={staff}
        hours={profile?.hours}
        timezone={profile?.timezone}
        chosenStaffId={
          staff.some((m) => m.id === withId) ? withId : undefined
        }
      />
    );
  }

  if (config.meta?.themeKey === "calla") {
    return (
      <CallaServicePage
        service={service}
        addons={addons}
        storeName={config.store.name}
        terms={config.pages?.services?.bookingTerms}
        staff={staff}
        hours={profile?.hours}
        timezone={profile?.timezone}
        // From "Book with Amara": her, if she does this service.
        chosenStaffId={
          staff.some((m) => m.id === withId) ? withId : undefined
        }
      />
    );
  }

  return (
    <ServiceBookingClient
      service={service}
      addons={addons}
      storeName={config.store.name}
      terms={config.pages?.services?.bookingTerms}
      staff={staff}
    />
  );
}
