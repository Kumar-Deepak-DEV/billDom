"use client";

import React, { useState } from "react";
import { SlideOverDrawer, StatusBadge } from "@/components/UiPrimitives";
import {
  formatCurrency,
  formatDate,
  getIntervalLabel,
  getSubscriptionRenewalAmount,
} from "@/lib/calculations";
import type { Customer, PricingPlan, Product, Subscription } from "@/lib/types";

interface SubscriptionDetailDrawerProps {
  subscription: Subscription | null;
  customer: Customer | undefined;
  productMap: Map<string, Product>;
  planMap: Map<string, PricingPlan>;
  enabledPlans: PricingPlan[];
  onClose: () => void;
  onChangePlan: (subscriptionId: string, newPlanId: string) => void;
  onSimulateRenewal: (subscriptionId: string, outcome: "succeed" | "fail") => void;
  onPause: (subscriptionId: string) => void;
  onResume: (subscriptionId: string) => void;
  onCancel: (subscriptionId: string) => void;
}

export function SubscriptionDetailDrawer({
  subscription,
  customer,
  productMap,
  planMap,
  enabledPlans,
  onClose,
  onChangePlan,
  onSimulateRenewal,
  onPause,
  onResume,
  onCancel,
}: SubscriptionDetailDrawerProps) {
  const [planChoice, setPlanChoice] = useState<{ subId: string; planId: string } | null>(
    null
  );

  const selectedPlanId =
    subscription && planChoice?.subId === subscription.id
      ? planChoice.planId
      : subscription?.planId ?? "";

  return (
    <SlideOverDrawer
      open={Boolean(subscription)}
      onClose={onClose}
      title={customer?.name ?? "Subscription"}
      subtitle={
        subscription
          ? `${productMap.get(subscription.productId)?.name ?? "Product"} • ${
              planMap.get(subscription.planId)?.name ?? "Plan"
            }`
          : undefined
      }
    >
      {subscription ? (
        <div className="space-y-6 text-sm">
          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Current Status
              </span>
              <StatusBadge status={subscription.status} />
            </div>
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <p className="text-xs text-slate-500">Upcoming Renewal Amount</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
                  {subscription.status === "cancelled"
                    ? "$0"
                    : formatCurrency(
                        getSubscriptionRenewalAmount(
                          subscription,
                          planMap.get(subscription.planId)
                        )
                      )}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Next Billing Date</p>
                <p className="text-sm font-semibold text-slate-900 mt-1">
                  {subscription.status === "cancelled"
                    ? "Cancelled"
                    : formatDate(subscription.nextBillingDate)}
                </p>
              </div>
            </div>
          </div>

          {subscription.status !== "cancelled" ? (
            <div className="rounded-xl border border-slate-200 p-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Upgrade or Downgrade Plan
              </h3>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <select
                  value={selectedPlanId}
                  onChange={(e) =>
                    setPlanChoice({ subId: subscription.id, planId: e.target.value })
                  }
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                >
                  {enabledPlans.map((pl) => {
                    const prod = productMap.get(pl.productId);
                    return (
                      <option key={pl.id} value={pl.id}>
                        {prod?.name} — {pl.name} ({formatCurrency(pl.amount)} /{" "}
                        {getIntervalLabel(pl.interval)})
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  disabled={selectedPlanId === subscription.planId}
                  onClick={() => onChangePlan(subscription.id, selectedPlanId)}
                  className="px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] disabled:opacity-40 text-white text-xs font-medium whitespace-nowrap"
                >
                  Apply Plan Change
                </button>
              </div>
            </div>
          ) : null}

          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Lifecycle & Billing Simulation
            </h3>
            <div className="flex flex-wrap gap-2">
              {(subscription.status === "active" ||
                subscription.status === "past_due") && (
                <>
                  <button
                    type="button"
                    onClick={() => onSimulateRenewal(subscription.id, "succeed")}
                    className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
                  >
                    Simulate Successful Renewal
                  </button>
                  <button
                    type="button"
                    onClick={() => onSimulateRenewal(subscription.id, "fail")}
                    className="px-3 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium"
                  >
                    Simulate Failed Charge
                  </button>
                </>
              )}

              {subscription.status === "active" ? (
                <button
                  type="button"
                  onClick={() => onPause(subscription.id)}
                  className="px-3 py-2 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-medium"
                >
                  Pause Subscription
                </button>
              ) : null}

              {subscription.status === "paused" ? (
                <button
                  type="button"
                  onClick={() => onResume(subscription.id)}
                  className="px-3 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white text-xs font-medium"
                >
                  Resume Subscription
                </button>
              ) : null}

              {subscription.status !== "cancelled" ? (
                <button
                  type="button"
                  onClick={() => onCancel(subscription.id)}
                  className="px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-medium"
                >
                  Cancel Subscription
                </button>
              ) : null}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Subscription History
            </h3>
            <div className="space-y-3 border-l-2 border-slate-200 ml-2 pl-4">
              {subscription.history
                .slice()
                .reverse()
                .map((entry) => (
                  <div key={entry.id} className="relative">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1677ff] border-2 border-white absolute -left-[21px] top-1" />
                    <p className="text-xs font-semibold text-slate-900">
                      {entry.description}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {formatDate(entry.date)}
                      {entry.amount !== undefined
                        ? ` • ${formatCurrency(entry.amount)}`
                        : ""}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : null}
    </SlideOverDrawer>
  );
}
