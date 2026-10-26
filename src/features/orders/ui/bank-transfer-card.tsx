"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard can fail in some contexts
    }
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={copied ? `${label} copied` : `Copy ${label.toLowerCase()}`}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium transition-colors hover:bg-muted"
    >
      {copied ? (
        <Check className="size-3.5" aria-hidden />
      ) : (
        <Copy className="size-3.5" aria-hidden />
      )}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export type BankDetails = {
  bankName: string;
  accountName: string;
  accountNumber: string;
  note?: string;
};

/** The amount to send and where to send it — the one thing a customer who
 * chose bank transfer has left to do, so it leads the page. */
export function BankTransferCard({
  details,
  amount,
  amountValue,
  children,
}: {
  details: BankDetails;
  /** Formatted for display, e.g. "₦1,500.00". */
  amount: string;
  /** Plain number to copy into a banking app, e.g. "1500". */
  amountValue: string;
  /** The proof-of-payment step, under the details. */
  children?: React.ReactNode;
}) {
  const rows = [
    { label: "Bank", value: details.bankName },
    { label: "Account name", value: details.accountName },
    { label: "Account number", value: details.accountNumber, copy: true },
  ];

  return (
    <section className="rounded-xl border border-border p-5 md:p-6">
      <h2 className="text-sm text-muted-foreground">Transfer</h2>
      <div className="mt-1 flex items-center justify-between gap-3">
        <p className="font-heading text-2xl font-semibold tabular-nums">
          {amount}
        </p>
        <CopyButton value={amountValue} label="Amount" />
      </div>

      <dl className="mt-5 divide-y divide-border rounded-lg border border-border">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex min-h-14 items-center justify-between gap-3 px-4 py-2.5"
          >
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">{row.label}</dt>
              <dd
                className={
                  row.copy
                    ? "truncate text-base font-semibold tracking-wide tabular-nums"
                    : "truncate text-sm font-medium"
                }
              >
                {row.value}
              </dd>
            </div>
            {row.copy ? (
              <CopyButton value={row.value} label={row.label} />
            ) : null}
          </div>
        ))}
      </dl>

      {details.note ? (
        <p className="mt-3 text-sm text-muted-foreground">{details.note}</p>
      ) : null}

      {children ? <div className="mt-5">{children}</div> : null}
    </section>
  );
}
