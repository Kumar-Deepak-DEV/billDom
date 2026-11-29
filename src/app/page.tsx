"use client";

import Link from "next/link";
import React, { useMemo } from "react";
import { useBilling } from "@/components/BillingProvider";
import { AttentionInvoicesCard } from "@/components/dashboard/AttentionInvoicesCard";
import { DashboardKpiGrid } from "@/components/dashboard/DashboardKpiGrid";
import { UpcomingRenewalsCard } from "@/components/dashboard/UpcomingRenewalsCard";
import { PlusIcon } from "@/components/Icons";
import { RevenueTrendChart } from "@/components/RevenueTrendChart";
import { computeDashboardMetrics } from "@/lib/calculations";

export default function DashboardPage() {
  const { db } = useBilling();
  const metrics = useMemo(() => computeDashboardMetrics(db), [db]);

  const customerMap = useMemo(
    () => new Map(db.customers.map((c) => [c.id, c])),
    [db.customers]
  );
  const planMap = useMemo(
    () => new Map(db.plans.map((p) => [p.id, p])),
    [db.plans]
  );

  const attentionInvoices = useMemo(
    () =>
      db.invoices
        .filter((inv) => inv.status === "overdue" || inv.status === "pending")
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [db.invoices]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Live overview of recurring revenue, upcoming renewals, and invoice collections.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/invoices"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            New Invoice
          </Link>
          <Link
            href="/subscribers"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white text-sm font-medium transition-colors shadow-xs"
          >
            <span>Assign Subscription</span>
            <PlusIcon className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <DashboardKpiGrid
        recordedRevenue={metrics.recordedRevenue}
        succeededCount={metrics.succeededCount}
        mrr={metrics.mrr}
        arr={metrics.arr}
        activeSubsCount={metrics.activeSubsCount}
        pastDueCount={metrics.pastDueCount}
        pendingInvoicesTotal={metrics.pendingInvoicesTotal}
        overdueInvoicesTotal={metrics.overdueInvoicesTotal}
        pendingCount={metrics.pendingInvoices.length}
        overdueCount={metrics.overdueInvoices.length}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <RevenueTrendChart data={metrics.monthlyTrends} />
        </div>

        <UpcomingRenewalsCard
          renewals={metrics.upcomingRenewals}
          customerMap={customerMap}
          planMap={planMap}
        />
      </div>

      <AttentionInvoicesCard
        invoices={attentionInvoices}
        customerMap={customerMap}
      />
    </div>
  );
}
