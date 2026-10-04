"use client";

import { useState } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { UploadPaymentEvidenceModal } from "./upload-payment-evidence-modal";

type PaymentInfo = {
  id: string;
  status?: string | null;
  evidenceCount?: number | null;
};

export function BankTransferEvidenceSection({
  payment,
  onUploaded,
}: {
  payment: PaymentInfo | null;
  onUploaded?: () => void;
}) {
  const [open, setOpen] = useState(false);

  const paymentId = payment?.id ?? null;
  const hasEvidence = Number(payment?.evidenceCount ?? 0) > 0;

  if (hasEvidence) {
    return (
      <p className="flex items-start gap-2 text-sm">
        <CircleCheck
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden
        />
        <span>
          We&apos;ve received your proof of payment and are checking it now.
        </span>
      </p>
    );
  }

  if (!paymentId) return null;

  return (
    <>
      <Button
        type="button"
        variant="clean"
        size="lg"
        className="h-11 w-full"
        onClick={() => setOpen(true)}
      >
        I&apos;ve paid — upload proof
      </Button>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        A screenshot or receipt from your banking app helps us confirm it
        faster.
      </p>

      <UploadPaymentEvidenceModal
        open={open}
        onClose={() => setOpen(false)}
        paymentId={paymentId}
        onUploaded={onUploaded}
      />
    </>
  );
}
