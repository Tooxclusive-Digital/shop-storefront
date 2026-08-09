"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import type {
  StorefrontService,
  StorefrontServiceAddon,
} from "@/features/Services/types/services";
import type { AvailableSlot } from "@/features/Services/actions/services";

type Step = "datetime" | "details" | "verify" | "confirm" | "done";

// "done" is a terminal state, not part of the numbered sequence — the
// guest never navigates back to it, so it doesn't get a step number.
const STEPS: Step[] = ["datetime", "details", "verify", "confirm"];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function BookingModal({
  open,
  onClose,
  service,
  addons,
}: {
  open: boolean;
  onClose: () => void;
  service: StorefrontService;
  addons: StorefrontServiceAddon[];
}) {
  const [step, setStep] = useState<Step>("datetime");

  // Step 1: date & time
  const [date, setDate] = useState(todayISO());
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);

  // Step 2: your info
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");

  // Step 3: verify email
  const [code, setCode] = useState("");
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Step 4: add-ons + confirm
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  // Reset everything when the modal is closed and reopened for a fresh
  // booking attempt — stale state from a previous open would otherwise
  // leak through (e.g. a verified-email flag for an email the guest since
  // changed).
  useEffect(() => {
    if (open) return;
    setStep("datetime");
    setDate(todayISO());
    setSelectedSlot(null);
    setGuestName("");
    setGuestEmail("");
    setGuestPhone("");
    setCode("");
    setSelectedAddonIds([]);
    setWhatsappUrl(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setSelectedSlot(null);
    setSlotsLoading(true);

    fetch(`/api/storefront-services/${service.slug}/availability?date=${date}`)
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
  }, [open, service.slug, date]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId)
        ? prev.filter((id) => id !== addonId)
        : [...prev, addonId],
    );
  };

  const goToVerify = async () => {
    if (!guestName.trim() || !guestEmail.trim()) {
      toast.error("Name and email are required.");
      return;
    }

    setIsSendingCode(true);
    try {
      const res = await fetch("/api/storefront-appointments/send-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestEmail }),
      });
      const json = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(json?.message ?? "Unable to send a verification code.");
        return;
      }

      setResendCooldown(60);
      setStep("verify");
    } catch {
      toast.error("Unable to send a verification code.");
    } finally {
      setIsSendingCode(false);
    }
  };

  const resendCode = async () => {
    if (resendCooldown > 0 || isSendingCode) return;
    setIsSendingCode(true);
    try {
      const res = await fetch("/api/storefront-appointments/send-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestEmail }),
      });
      const json = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(json?.message ?? "Unable to resend the code.");
        return;
      }

      toast.success("Code resent.");
      setResendCooldown(60);
    } catch {
      toast.error("Unable to resend the code.");
    } finally {
      setIsSendingCode(false);
    }
  };

  const verifyCode = async () => {
    if (code.trim().length !== 6) {
      toast.error("Enter the 6-digit code.");
      return;
    }

    setIsVerifying(true);
    try {
      const res = await fetch("/api/storefront-appointments/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestEmail, code: code.trim() }),
      });
      const json = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(json?.message ?? "That code didn't work.");
        return;
      }

      setStep("confirm");
    } catch {
      toast.error("That code didn't work.");
    } finally {
      setIsVerifying(false);
    }
  };

  const submitBooking = async () => {
    if (!selectedSlot) return;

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

      window.open(result.whatsappUrl, "_blank", "noopener,noreferrer");
      setWhatsappUrl(result.whatsappUrl);
      setStep("done");
    } catch {
      toast.error("Unable to start booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepTitles: Record<Step, string> = {
    datetime: "Choose a date & time",
    details: "Your details",
    verify: "Verify your email",
    confirm: "Add-ons & confirm",
    done: "Slot held",
  };

  const currentStepIndex = STEPS.indexOf(step); // -1 for "done"

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          {currentStepIndex !== -1 && (
            <p className="text-xs font-medium text-muted-foreground">
              Step {currentStepIndex + 1} of {STEPS.length}
            </p>
          )}
          <DialogTitle>{stepTitles[step]}</DialogTitle>
          <DialogDescription>{service.name}</DialogDescription>
          {currentStepIndex !== -1 && (
            <div className="flex gap-1.5 pt-1">
              {STEPS.map((s, i) => (
                <span
                  key={s}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    i <= currentStepIndex ? "bg-primary" : "bg-muted"
                  }`}
                />
              ))}
            </div>
          )}
        </DialogHeader>

        {step === "datetime" && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="booking-date">Date</Label>
              <Input
                id="booking-date"
                type="date"
                min={todayISO()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-2 h-12"
              />
            </div>

            <div>
              <Label>Time</Label>
              {slotsLoading ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  Loading available times…
                </p>
              ) : slots.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  No open times on this date — try another day.
                </p>
              ) : (
                <div className="mt-2 flex max-h-48 flex-wrap gap-2 overflow-y-auto">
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
                        className={`rounded-md border px-3 py-2 text-sm transition-colors ${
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

            <Button
              variant="pill"
              className="w-full"
              disabled={!selectedSlot}
              onClick={() => setStep("details")}
            >
              Next
            </Button>
          </div>
        )}

        {step === "details" && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="guest-name">Your name</Label>
              <Input
                id="guest-name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="mt-2 h-12"
                required
              />
            </div>
            <div>
              <Label htmlFor="guest-email">Email</Label>
              <Input
                id="guest-email"
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                className="mt-2 h-12"
                required
              />
            </div>
            <div>
              <Label htmlFor="guest-phone">Phone (optional)</Label>
              <Input
                id="guest-phone"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                className="mt-2 h-12"
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="pillClean"
                className="flex-1"
                onClick={() => setStep("datetime")}
              >
                Back
              </Button>
              <Button
                variant="pill"
                className="flex-1"
                disabled={isSendingCode}
                onClick={goToVerify}
              >
                {isSendingCode ? "Sending code…" : "Next"}
              </Button>
            </div>
          </div>
        )}

        {step === "verify" && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              We sent a 6-digit code to <strong>{guestEmail}</strong>.
            </p>

            <div>
              <Label htmlFor="verify-code">Verification code</Label>
              <Input
                id="verify-code"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                className="mt-2 h-12 tracking-[0.3em] text-center"
                placeholder="000000"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={() => setStep("details")}
                className="text-muted-foreground underline underline-offset-2"
              >
                Edit email
              </button>
              <button
                type="button"
                onClick={resendCode}
                disabled={resendCooldown > 0 || isSendingCode}
                className="text-primary underline underline-offset-2 disabled:text-muted-foreground disabled:no-underline"
              >
                {resendCooldown > 0
                  ? `Resend code (${resendCooldown}s)`
                  : "Resend code"}
              </button>
            </div>

            <Button
              variant="pill"
              className="w-full"
              disabled={isVerifying || code.length !== 6}
              onClick={verifyCode}
            >
              {isVerifying ? "Verifying…" : "Verify"}
            </Button>
          </div>
        )}

        {step === "confirm" && (
          <div className="space-y-4">
            {addons.length > 0 && (
              <div>
                <Label>Add-ons (optional)</Label>
                <div className="mt-2 max-h-56 space-y-2 overflow-y-auto">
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
                        className="flex items-start gap-3 rounded-md border px-3 py-2.5 text-sm cursor-pointer hover:border-primary/50"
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
                            <span className="mt-1 block text-xs text-muted-foreground">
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

            <div className="rounded-md border p-3 text-sm text-muted-foreground">
              {selectedSlot &&
                `${new Intl.DateTimeFormat(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                }).format(new Date(selectedSlot.startAt))} at ${new Intl.DateTimeFormat(
                  undefined,
                  { hour: "2-digit", minute: "2-digit" },
                ).format(new Date(selectedSlot.startAt))}`}
            </div>

            <p className="text-sm text-muted-foreground">
              We&apos;ll hold this slot while you message us on WhatsApp to
              confirm and arrange payment.
            </p>

            <Button
              variant="pill"
              className="w-full bg-[#25D366]! hover:bg-[#1DA851]!"
              disabled={isSubmitting}
              onClick={submitBooking}
            >
              {isSubmitting ? "Starting booking…" : "Continue on WhatsApp"}
            </Button>
          </div>
        )}

        {step === "done" && whatsappUrl && (
          <div className="space-y-4 text-center">
            <p className="text-base font-medium text-foreground">
              Slot held — check WhatsApp to confirm
            </p>
            <p className="text-sm text-muted-foreground">
              We&apos;ve opened WhatsApp in a new tab. Send the message to
              confirm your booking and arrange payment. Didn&apos;t open?
            </p>
            <Button
              asChild
              variant="pill"
              className="w-full bg-[#25D366]! hover:bg-[#1DA851]!"
            >
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                Open WhatsApp
              </a>
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
