import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getServiceBySlug,
  listServiceAddons,
} from "@/features/Services/actions/services";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { ServiceBookingClient } from "@/features/Services/ui/service-booking-client";
import { CallaServicePage } from "@/themes/calla/services/service-page";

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
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, addons, config] = await Promise.all([
    getServiceBySlug(slug),
    listServiceAddons(),
    getStorefrontConfig(),
  ]);

  if (!service || !service.isActive) return notFound();

  if (config.meta?.themeKey === "calla") {
    return (
      <CallaServicePage
        service={service}
        addons={addons}
        storeName={config.store.name}
        terms={config.pages?.services?.bookingTerms}
      />
    );
  }

  return (
    <ServiceBookingClient
      service={service}
      addons={addons}
      storeName={config.store.name}
      terms={config.pages?.services?.bookingTerms}
    />
  );
}
