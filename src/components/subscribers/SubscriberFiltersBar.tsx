"use client";

import React from "react";
import { FilterChip } from "@/components/UiPrimitives";
import { getIntervalLabel } from "@/lib/calculations";
import type { PricingPlan, SubscriptionStatus } from "@/lib/types";

interface SubscriberFiltersBarProps {
  filtersOpen: boolean;
  plans: PricingPlan[];
  planFilter: string;
  onPlanFilterChange: (val: string) => void;
  statusFilter: SubscriptionStatus | "all";
  onStatusFilterChange: (val: SubscriptionStatus | "all") => void;
  methodFilter: "all" | "card" | "bank";
  onMethodFilterChange: (val: "all" | "card" | "bank") => void;
  showCurrencyChip: boolean;
  onDismissCurrencyChip: () => void;
}

export function SubscriberFiltersBar({
  filtersOpen,
  plans,
  planFilter,
  onPlanFilterChange,
  statusFilter,
  onStatusFilterChange,
  methodFilter,
  onMethodFilterChange,
  showCurrencyChip,
  onDismissCurrencyChip,
}: SubscriberFiltersBarProps) {
  const selectedPlanName =
    planFilter === "all"
      ? "Starter, Professional, Enterprise"
      : plans.find((p) => p.id === planFilter)?.name ?? "Selected";

  return (
    <div className="space-y-3">
      {filtersOpen ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Pricing Plan
            </label>
            <select
              value={planFilter}
              onChange={(e) => onPlanFilterChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              <option value="all">All Plans</option>
              {plans.map((pl) => (
                <option key={pl.id} value={pl.id}>
                  {pl.name} ({getIntervalLabel(pl.interval)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Subscription Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) =>
                onStatusFilterChange(e.target.value as SubscriptionStatus | "all")
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="past_due">Past Due</option>
              <option value="paused">Paused</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Payment Method
            </label>
            <select
              value={methodFilter}
              onChange={(e) =>
                onMethodFilterChange(e.target.value as "all" | "card" | "bank")
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              <option value="all">All Methods</option>
              <option value="card">Card / Digital Wallet</option>
              <option value="bank">Bank / ACH / Manual</option>
            </select>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <FilterChip
          label="Product"
          value={selectedPlanName}
          onClear={
            planFilter !== "all" ? () => onPlanFilterChange("all") : undefined
          }
        />
        {showCurrencyChip ? (
          <FilterChip
            label="Currency"
            value="USD"
            onClear={onDismissCurrencyChip}
          />
        ) : null}
        {statusFilter !== "all" ? (
          <FilterChip
            label="Status"
            value={statusFilter.replace("_", " ")}
            onClear={() => onStatusFilterChange("all")}
          />
        ) : null}
        <FilterChip
          label="Payment Method"
          value={
            methodFilter === "all"
              ? "All"
              : methodFilter === "card"
                ? "Card"
                : "Bank / ACH"
          }
          onClear={
            methodFilter !== "all"
              ? () => onMethodFilterChange("all")
              : undefined
          }
        />
      </div>
    </div>
  );
}
