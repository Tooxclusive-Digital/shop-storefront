"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import type {
  StorefrontService,
  StorefrontServiceAddon,
} from "@/features/Services/types/services";
import type { AvailableSlot } from "@/features/Services/actions/services";
import { ServiceFeaturesList } from "@/features/Services/ui/service-features-list";
import { useEffect } from "react";

function formatPrice(service: StorefrontService) {
  if (service.pricingType === "custom" || service.priceMinor === null) {
    return "Enquire";
  }
  const amount = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: service.currency,
    minimumFractionDigits: 2,
  }).format(service.priceMinor / 100);

  if (service.pricingType === "perPerson") return `${amount} / person`;
  if (service.pricingType === "fromPrice") return `From ${amount}`;
  return amount;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function ServiceBookingClient({
  service,
  addons = [],
}: {
  service: StorefrontService;
  addons?: StorefrontServiceAddon[];
}) {
  const [date, setDate] = useState(todayISO());
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);

  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Set once checkout succeeds — WhatsApp opens in a new tab, so this page
  // stays alive and switches to a confirmation state instead of the guest
  // being left staring at the form they just submitted.
  const [bookedWhatsappUrl, setBookedWhatsappUrl] = useState<string | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    setSelectedSlot(null);
    setSlotsLoading(true);

    fetch(
      `/api/storefront-services/${service.slug}/availability?date=${date}`,
    )
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((json) => {
        if (cancelled) return;
        setSlots((json?.data ?? json) as AvailableSlot[]);
      })
      .catch(() => {
        if (!cancelled) setSlots([]);
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [service.slug, date]);

  const hasDeposit = !!service.depositPercent;

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId)
        ? prev.filter((id) => id !== addonId)
        : [...prev, addonId],
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) {
      toast.error("Choose a time slot first.");
      return;
    }
    if (!guestName.trim() || !guestEmail.trim()) {
      toast.error("Name and email are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/storefront-appointments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          startAt: selectedSlot.startAt,
          resourceId: selectedSlot.resourceId,
          guestName,
          guestEmail,
          guestPhone: guestPhone || undefined,
          addonIds: selectedAddonIds.length ? selectedAddonIds : undefined,
        }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(json?.message ?? "Unable to start booking.");
        return;
      }

      const result = json?.data ?? json;
      if (!result?.whatsappUrl) {
        toast.error("Unable to start booking.");
        return;
      }

      // New tab so this page survives — the guest can come back to it if
      // they close WhatsApp or the popup gets blocked (see the fallback
      // link in the confirmation state below).
      window.open(result.whatsappUrl, "_blank", "noopener,noreferrer");
      setBookedWhatsappUrl(result.whatsappUrl);
    } catch {
      toast.error("Unable to start booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-[95%] max-w-6xl pt-14 pb-12 md:pb-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Info column */}
        <div>
          <h1 className="font-heading text-3xl md:text-4xl font-normal text-foreground">
            {service.name}
          </h1>

          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-semibold text-primary">
              {formatPrice(service)}
            </span>
            {service.priceSuffix && service.pricingType !== "custom" && (
              <span className="text-base text-muted-foreground">
                {service.priceSuffix}
              </span>
            )}
          </div>

          <p className="mt-2 text-sm text-muted-foreground">
            {service.durationMinutes} min
            {hasDeposit ? ` · ${service.depositPercent}% deposit` : ""}
          </p>

          {service.description && (
            <p className="mt-4 text-base text-foreground">
              {service.description}
            </p>
          )}

          {service.featuresHtml && (
            <ServiceFeaturesList
              featuresHtml={service.featuresHtml}
              className="mt-6 space-y-2 text-base text-foreground"
            />
          )}
        </div>

        {/* Booking column */}
        <div className="lg:sticky lg:top-8 lg:self-start">
          {bookedWhatsappUrl ? (
            <div className="rounded-lg border p-6 text-center">
              <p className="text-lg font-medium text-foreground">
                Slot held — check WhatsApp to confirm
              </p>
              <p className="mt-2 text-base text-muted-foreground">
                We&apos;ve opened WhatsApp in a new tab. Send the message to
                confirm your booking and arrange payment. Didn&apos;t open?
              </p>
              <Button
                asChild
                variant="pill"
                className="mt-4 bg-[#25D366]! hover:bg-[#1DA851]!"
              >
                <a
                  href={bookedWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open WhatsApp
                </a>
              </Button>
            </div>
          ) : !service.isBookableOnline ? (
            <div className="rounded-lg border p-6 text-center">
              <p className="text-base text-foreground">
                This service isn&apos;t bookable online yet.
              </p>
              <Button asChild variant="pill" className="mt-4">
                <a href={`/contact?service=${service.slug}`}>Enquire now</a>
              </Button>
            </div>
          ) : (
            <form
              onSubmit={submit}
              className="space-y-6 rounded-lg border p-6 text-base"
            >
              <div>
                <Label htmlFor="booking-date" className="text-base">
                  Date
                </Label>
                <Input
                  id="booking-date"
                  type="date"
                  min={todayISO()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-2 h-12 text-base"
                />
              </div>

              <div>
                <Label className="text-base">Time</Label>
                {slotsLoading ? (
                  <p className="mt-2 text-base text-muted-foreground">
                    Loading available times…
                  </p>
                ) : slots.length === 0 ? (
                  <p className="mt-2 text-base text-muted-foreground">
                    No open times on this date — try another day.
                  </p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {slots.map((slot) => {
                      const time = new Intl.DateTimeFormat(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(slot.startAt));
                      const selected = selectedSlot?.startAt === slot.startAt;

                      return (
                        <button
                          key={`${slot.startAt}-${slot.resourceId}`}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`rounded-md border px-4 py-2.5 text-base transition-colors ${
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "hover:border-primary/50"
                          }`}
                        >
                          {time}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="guest-name" className="text-base">
                    Your name
                  </Label>
                  <Input
                    id="guest-name"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="mt-2 h-12 text-base"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="guest-email" className="text-base">
                    Email
                  </Label>
                  <Input
                    id="guest-email"
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="mt-2 h-12 text-base"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="guest-phone" className="text-base">
                    Phone (optional)
                  </Label>
                  <Input
                    id="guest-phone"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="mt-2 h-12 text-base"
                  />
                </div>
              </div>

              {addons.length > 0 && (
                <div>
                  <Label className="text-base">Add-ons (optional)</Label>
                  <div className="mt-2 space-y-2">
                    {addons.map((addon) => {
                      const checked = selectedAddonIds.includes(addon.id);
                      const price = new Intl.NumberFormat(undefined, {
                        style: "currency",
                        currency: addon.currency,
                        minimumFractionDigits: 2,
                      }).format(addon.priceMinor / 100);

                      return (
                        <label
                          key={addon.id}
                          className="flex items-start gap-3 rounded-md border px-4 py-3 text-base cursor-pointer hover:border-primary/50"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="mt-1"
                          />
                          <span className="flex-1">
                            <span className="flex items-baseline justify-between gap-2">
                              <span>{addon.name}</span>
                              <span className="text-muted-foreground">
                                {price}
                              </span>
                            </span>
                            {addon.description && (
                              <span className="mt-1 block text-sm text-muted-foreground">
                                {addon.description}
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <p className="text-sm text-muted-foreground">
                We&apos;ll hold this slot while you message us on WhatsApp to
                confirm and arrange payment.
              </p>

              <Button
                type="submit"
                variant="pill"
                className="w-full bg-[#25D366]! hover:bg-[#1DA851]!"
                disabled={isSubmitting || !selectedSlot}
              >
                {isSubmitting ? "Starting booking…" : "Continue on WhatsApp"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
