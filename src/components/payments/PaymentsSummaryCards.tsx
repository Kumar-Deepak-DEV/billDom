"use client";

import React from "react";
import { formatCurrency } from "@/lib/calculations";

interface PaymentsSummaryProps {
  succeededTotal: number;
  succeededCount: number;
  pendingTotal: number;
  pendingCount: number;
  failedTotal: number;
  failedCount: number;
}

export function PaymentsSummaryCards({
  succeededTotal,
  succeededCount,
  pendingTotal,
  pendingCount,
  failedTotal,
  failedCount,
}: PaymentsSummaryProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-medium text-slate-500">Succeeded Payments</p>
        <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
          {formatCurrency(succeededTotal)}
        </p>
        <p className="text-xs text-emerald-600 font-medium mt-1">
          {succeededCount} settled transactions
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-medium text-slate-500">Pending Clearing</p>
        <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
          {formatCurrency(pendingTotal)}
        </p>
        <p className="text-xs text-amber-600 font-medium mt-1">
          {pendingCount} awaiting confirmation
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-medium text-slate-500">Failed Attempts</p>
        <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
          {formatCurrency(failedTotal)}
        </p>
        <p className="text-xs text-red-600 font-medium mt-1">
          {failedCount} failed records
        </p>
      </div>
    </div>
  );
}
