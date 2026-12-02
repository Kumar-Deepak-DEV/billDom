"use client";

import React from "react";
import { formatCurrency } from "@/lib/calculations";

interface SubscriberMetricsProps {
  totalSubscribers: number;
  totalSubscriptionsCount: number;
  arr: number;
  mrr: number;
  avgArrPerSubscriber: number;
  recordedRevenue: number;
  succeededCount: number;
  failedAmount: number;
  failedCount: number;
  churnRate: number;
  renewalRate: number;
}

export function SubscriberMetricsStrip({
  totalSubscribers,
  totalSubscriptionsCount,
  arr,
  mrr,
  avgArrPerSubscriber,
  recordedRevenue,
  succeededCount,
  failedAmount,
  failedCount,
  churnRate,
  renewalRate,
}: SubscriberMetricsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-medium text-slate-700">Total Subscribers</p>
        <p className="text-[22px] font-bold text-slate-900 mt-1 tabular-nums">
          {totalSubscribers}
        </p>
        <p className="text-[11px] font-medium text-emerald-600 mt-1">
          ↑ {totalSubscriptionsCount} total contracts
        </p>
      </div>

      <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-medium text-slate-700">ARR</p>
          <p className="text-[22px] font-bold text-slate-900 mt-1 tabular-nums">
            {formatCurrency(arr)}
          </p>
          <p className="text-[11px] font-medium text-emerald-600 mt-1">
            ↑ Annualized run rate
          </p>
        </div>
        <div className="border-l border-slate-100 pl-4">
          <p className="text-xs font-medium text-slate-700">MRR</p>
          <p className="text-[22px] font-bold text-slate-900 mt-1 tabular-nums">
            {formatCurrency(mrr)}
          </p>
          <p className="text-[11px] font-medium text-emerald-600 mt-1">
            ↑ Active recurring
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-medium text-slate-700 truncate">
          Avg. ARR per Subscriber
        </p>
        <p className="text-[22px] font-bold text-slate-900 mt-1 tabular-nums">
          {formatCurrency(avgArrPerSubscriber)}
        </p>
        <p className="text-[11px] font-medium text-emerald-600 mt-1">
          ↑ Net account value
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-slate-700">Payments</p>
          <div className="flex items-baseline gap-3 mt-1">
            <div>
              <p className="text-[17px] font-bold text-slate-900 tabular-nums">
                {formatCurrency(recordedRevenue)}
              </p>
              <p className="text-[11px] text-slate-400">
                {succeededCount} Succeeded
              </p>
            </div>
            <div>
              <p className="text-[17px] font-bold text-slate-900 tabular-nums">
                {formatCurrency(failedAmount)}
              </p>
              <p className="text-[11px] text-slate-400">
                {failedCount} Failed
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-2 gap-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium text-slate-700">Churn</p>
            <p className="text-base font-bold text-slate-900 mt-1 tabular-nums">
              {churnRate.toFixed(1)}%
            </p>
            <p className="text-[10px] font-medium text-red-600 mt-0.5">
              Cancelled
            </p>
          </div>
          <div className="w-1.5 h-12 rounded-full bg-slate-100 overflow-hidden flex flex-col justify-end">
            <div
              className="w-full rounded-full bg-red-500"
              style={{ height: `${Math.min(100, Math.max(12, churnRate))}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-l border-slate-100 pl-3">
          <div>
            <p className="text-[11px] font-medium text-slate-700">Renewals</p>
            <p className="text-base font-bold text-slate-900 mt-1 tabular-nums">
              {renewalRate.toFixed(1)}%
            </p>
            <p className="text-[10px] font-medium text-emerald-600 mt-0.5">
              Retained
            </p>
          </div>
          <div className="w-1.5 h-12 rounded-full bg-slate-100 overflow-hidden flex flex-col justify-end">
            <div
              className="w-full rounded-full bg-emerald-500"
              style={{ height: `${Math.min(100, renewalRate)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
