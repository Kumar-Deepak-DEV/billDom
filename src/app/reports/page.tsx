"use client";

import React, { useMemo } from "react";
import { useBilling } from "@/components/BillingProvider";
import { DownloadIcon } from "@/components/Icons";
import { RevenueTrendChart } from "@/components/RevenueTrendChart";
import {
  computeDashboardMetrics,
  formatCurrency,
  getIntervalLabel,
  getPlanMonthlyValue,
} from "@/lib/calculations";

export default function ReportsPage() {
  const { db } = useBilling();
  const metrics = useMemo(() => computeDashboardMetrics(db), [db]);

  const planBreakdown = useMemo(() => {
    return db.plans.map((plan) => {
      const product = db.products.find((p) => p.id === plan.productId);
      const activeSubs = db.subscriptions.filter(
        (s) => s.planId === plan.id && s.status === "active"
      );
      const mrrContribution = activeSubs.length * getPlanMonthlyValue(plan);
      return {
        plan,
        productName: product?.name ?? "Product",
        activeCount: activeSubs.length,
        mrrContribution,
      };
    });
  }, [db.plans, db.products, db.subscriptions]);

  const segmentBreakdown = useMemo(() => {
    const segments: Array<{ key: "enterprise" | "subscriber" | "partner"; label: string }> = [
      { key: "enterprise", label: "Enterprises" },
      { key: "subscriber", label: "Subscribers" },
      { key: "partner", label: "Partners" },
    ];
    return segments.map((seg) => {
      const custIds = new Set(
        db.customers.filter((c) => c.segment === seg.key).map((c) => c.id)
      );
      const revenue = db.payments
        .filter((p) => p.status === "succeeded" && custIds.has(p.customerId))
        .reduce((sum, p) => sum + p.amount, 0);
      return {
        ...seg,
        customerCount: custIds.size,
        revenue,
      };
    });
  }, [db.customers, db.payments]);

  const handleExportCsv = () => {
    const header = ["Month", "Recurring Revenue", "One-time Revenue", "Total Revenue"];
    const rows = metrics.monthlyTrends.map((m) => [
      m.label,
      m.recurring.toFixed(2),
      m.oneTime.toFixed(2),
      m.total.toFixed(2),
    ]);
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "received-revenue-report.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            Reports & Analytics
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            MRR attribution by pricing plan, customer segment revenue, and collection health.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <DownloadIcon className="w-4 h-4" />
          <span>Export Revenue CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">MRR</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {formatCurrency(metrics.mrr)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">ARR</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {formatCurrency(metrics.arr)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Renewal Rate</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
            {metrics.renewalRate.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Churn Rate</p>
          <p className="text-2xl font-bold text-red-600 mt-1 tabular-nums">
            {metrics.churnRate.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <RevenueTrendChart data={metrics.monthlyTrends} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900">
              MRR by Pricing Plan
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {planBreakdown.map(({ plan, productName, activeCount, mrrContribution }) => (
              <div
                key={plan.id}
                className="px-6 py-3.5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {productName} — {plan.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {getIntervalLabel(plan.interval)} • {activeCount} active subscription
                    {activeCount === 1 ? "" : "s"}
                  </p>
                </div>
                <p className="text-sm font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(mrrContribution)}/mo
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900">
              Collected Revenue by Customer Segment
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {segmentBreakdown.map((seg) => (
              <div
                key={seg.key}
                className="px-6 py-4 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">{seg.label}</p>
                  <p className="text-xs text-slate-500">
                    {seg.customerCount} customer{seg.customerCount === 1 ? "" : "s"}
                  </p>
                </div>
                <p className="text-sm font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(seg.revenue)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
