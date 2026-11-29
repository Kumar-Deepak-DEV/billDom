"use client";

import React from "react";
import { formatCurrency } from "@/lib/calculations";

interface DashboardKpiGridProps {
  recordedRevenue: number;
  succeededCount: number;
  mrr: number;
  arr: number;
  activeSubsCount: number;
  pastDueCount: number;
  pendingInvoicesTotal: number;
  overdueInvoicesTotal: number;
  pendingCount: number;
  overdueCount: number;
}

export function DashboardKpiGrid({
  recordedRevenue,
  succeededCount,
  mrr,
  arr,
  activeSubsCount,
  pastDueCount,
  pendingInvoicesTotal,
  overdueInvoicesTotal,
  pendingCount,
  overdueCount,
}: DashboardKpiGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-medium text-slate-500">Recorded Revenue</p>
        <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
          {formatCurrency(recordedRevenue)}
        </p>
        <p className="text-xs text-emerald-600 font-medium mt-1.5">
          {succeededCount} succeeded payments
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-medium text-slate-500">
          Monthly Recurring Revenue (MRR)
        </p>
        <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
          {formatCurrency(mrr)}
        </p>
        <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
          ARR:{" "}
          <span className="font-semibold text-slate-700">
            {formatCurrency(arr)}
          </span>
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-medium text-slate-500">Active Subscriptions</p>
        <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
          {activeSubsCount}
        </p>
        <p className="text-xs text-slate-500 mt-1.5">
          {pastDueCount > 0 ? (
            <span className="text-red-600 font-medium">
              {pastDueCount} past due requiring follow-up
            </span>
          ) : (
            <span className="text-emerald-600 font-medium">
              All active accounts healthy
            </span>
          )}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-medium text-slate-500">
          Pending & Overdue Invoices
        </p>
        <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
          {formatCurrency(pendingInvoicesTotal + overdueInvoicesTotal)}
        </p>
        <p className="text-xs mt-1.5 flex items-center gap-2">
          <span className="text-amber-600 font-medium">{pendingCount} pending</span>
          <span className="text-slate-300">•</span>
          <span className="text-red-600 font-medium">{overdueCount} overdue</span>
        </p>
      </div>
    </div>
  );
}
