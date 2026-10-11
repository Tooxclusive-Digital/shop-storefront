"use client";

import { useState } from "react";
import { toast } from "sonner";
import { BankTransferCard } from "@/features/orders/ui/bank-transfer-card";
import { BankTransferEvidenceSection } from "@/features/orders/ui/BankTransferEvidenceSection";
import type { BookingTransfer } from "@/features/Services/hooks/use-booking-flow";
import { money } from "@/features/Services/lib/booking-format";

/**
 * Where to send a booking's transfer, and the proof once it's sent: as on
 * an order's page. Shared by the booking themes.
 */
export function BookingTransferDetails({
  transfer,
}: {
  transfer: BookingTransfer;
}) {
  const [proofSent, setProofSent] = useState(false);
  const { bankDetails: bank } = transfer;

  return (
    <BankTransferCard
      details={{
        bankName: bank.bankName ?? "—",
        accountName: bank.accountName ?? "—",
        accountNumber: bank.accountNumber,
        note: [
          `Use ${transfer.reference} as the payment reference.`,
          bank.instructions,
        ]
          .filter(Boolean)
          .join(" "),
      }}
      amount={money(transfer.amountMinor, transfer.currency)}
      amountValue={String(transfer.amountMinor / 100)}
    >
      <BankTransferEvidenceSection
        payment={{ id: transfer.paymentId, evidenceCount: proofSent ? 1 : 0 }}
        onUploaded={() => {
          setProofSent(true);
          toast.success("Proof of payment sent.");
        }}
      />
    </BankTransferCard>
  );
}
