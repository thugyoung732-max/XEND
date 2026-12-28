import React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock3, ExternalLink, ReceiptText, XCircle } from "lucide-react";
import { notFound } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatLongDateTime } from "@/lib/datetime";
import { formatUSD } from "@/lib/money";

export const metadata = { title: "Transaction receipt — XEND" };

const STATUS = {
  COMPLETED: { label: "Completed", className: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700" },
  PENDING: { label: "Pending", className: "border-amber-500/25 bg-amber-500/10 text-amber-700" },
  FAILED: { label: "Failed", className: "border-red-500/25 bg-red-500/10 text-red-700" },
} as const;

export default async function TransactionReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const transaction = await prisma.transaction.findFirst({
    where: { id, OR: [{ senderId: user.id }, { recipientId: user.id }] },
    include: {
      sender: { select: { username: true, displayName: true } },
      recipient: { select: { username: true, displayName: true } },
      depositCode: { select: { code: true } },
    },
  });
  if (!transaction) notFound();

  const outgoing = transaction.senderId === user.id && transaction.recipientId !== user.id;
  const status = STATUS[transaction.status as keyof typeof STATUS] ?? STATUS.PENDING;
  const title =
    transaction.type === "WITHDRAWAL" ? "Withdrawal" :
    transaction.type === "DEPOSIT" ? "Deposit" :
    transaction.type === "TRANSFER" ? "Transfer" :
    transaction.type === "WELCOME_BONUS" ? "Opening balance" :
    transaction.type === "ADMIN_RESET" ? "Balance reset" : "Balance adjustment";
  const counterparty = outgoing ? transaction.recipient : transaction.sender;
  const balanceAfter = outgoing ? transaction.senderBalanceAfterCents : transaction.recipientBalanceAfterCents;

  let payNowUrl: string | null = null;
  if (transaction.type === "WITHDRAWAL" && transaction.status === "PENDING" && transaction.paymentEnabled && transaction.paymentUrl) {
    try {
      const parsed = new URL(transaction.paymentUrl);
      if (parsed.protocol === "https:") payNowUrl = parsed.toString();
    } catch {
      // Never render an invalid or unsafe stored payment URL.
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Link href="/app/activity" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to activity
      </Link>
      <section className="fm-card overflow-hidden">
        <div className="border-b border-border/70 px-6 py-7 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-fm-ink text-fm-gold-fill">
            <ReceiptText className="h-7 w-7" />
          </span>
          <p className="fm-label mt-4">XEND transaction receipt</p>
          <h1 className="mt-2 font-display text-2xl font-semibold text-foreground">{title}</h1>
          <p className="fm-numeric mt-3 text-3xl font-semibold text-foreground">
            {outgoing ? "−" : "+"}{formatUSD(transaction.amountCents)}
          </p>
          <span className={"mt-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold " + status.className}>
            {transaction.status === "COMPLETED" ? <CheckCircle2 className="h-3.5 w-3.5" /> :
             transaction.status === "FAILED" ? <XCircle className="h-3.5 w-3.5" /> :
             <Clock3 className="h-3.5 w-3.5" />}
            {status.label}
          </span>
        </div>
        <div className="space-y-4 px-6 py-6">
          <Detail label="Transaction ID" value={transaction.reference} mono />
          <Detail label="Date" value={formatLongDateTime(transaction.createdAt)} />
          {transaction.type === "TRANSFER" && counterparty ? (
            <Detail label={outgoing ? "Sent to" : "Received from"} value={counterparty.displayName + " (@" + counterparty.username + ")"} />
          ) : null}
          {transaction.type === "WITHDRAWAL" && transaction.destination ? <Detail label="Withdrawal destination" value={transaction.destination} /> : null}
          {transaction.type === "DEPOSIT" && transaction.depositCode ? <Detail label="Deposit code" value={transaction.depositCode.code} mono /> : null}
          {transaction.feeCents > 0 ? <Detail label="Recorded fee" value={formatUSD(transaction.feeCents)} hint={transaction.feeReason ?? undefined} /> : null}
          {transaction.note ? <Detail label="Note" value={transaction.note} /> : null}
          {balanceAfter !== null ? <Detail label="Balance after transaction" value={formatUSD(balanceAfter)} /> : null}
          {transaction.resolvedAt ? <Detail label="Last updated" value={formatLongDateTime(transaction.resolvedAt)} /> : null}
          {transaction.status === "FAILED" && transaction.failureReason ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-700">{transaction.failureReason}</div>
          ) : null}
        </div>
        {payNowUrl ? (
          <div className="border-t border-border/70 bg-amber-50/60 px-6 py-5">
            <p className="text-sm font-semibold text-foreground">Continue payment</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              This opens the external payment page configured for this withdrawal. XEND does not automatically verify payment completion.
            </p>
            <a href={payNowUrl} className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-fm-gold-fill px-5 py-3 text-sm font-bold text-[#171717] transition-colors hover:bg-fm-gold-bright">
              <ExternalLink className="h-4 w-4" /> Pay Now
            </a>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function Detail({ label, value, mono = false, hint }: { label: string; value: string; mono?: boolean; hint?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/50 pb-3 last:border-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={"max-w-[65%] text-right text-sm font-medium text-foreground " + (mono ? "font-mono text-xs" : "")}>
        {value}
        {hint ? <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span> : null}
      </span>
    </div>
  );
}
