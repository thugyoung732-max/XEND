import React from 'react';

import { Info } from "lucide-react";

import { WithdrawForm } from "@/components/fairmoney/withdraw-form";
import { requireUser } from "@/lib/auth";
import { getPublicWithdrawalFee } from "@/lib/withdrawal-fee";

export const metadata = { title: "Withdraw — XEND" };

export default async function WithdrawPage() {
  const user = await requireUser();
  const fee = await getPublicWithdrawalFee(user.id);

  return (
    <div className="space-y-8">
      <header className="fm-rise">
        <p className="fm-label">Withdraw funds</p>
        <h1 className="mt-3 font-display text-[30px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
          Withdraw to an account
        </h1>
        <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
          Submit a payout request for admin review. XEND records the request in its internal ledger;
          it does not itself send funds to a bank account. Any Pay Now link opens an external site
          and payment completion is not automatically verified by XEND.
        </p>
      </header>

      <WithdrawForm balanceCents={user.balanceCents} fee={fee} />

      <p className="fm-notice border border-border bg-card/70 text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        You can follow the status of every request in Activity. Pending withdrawals show as
        Processing until they are reviewed.
      </p>
    </div>
  );
}
