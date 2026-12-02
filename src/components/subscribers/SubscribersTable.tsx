"use client";

import React, { useState } from "react";
import { DotsVerticalIcon } from "@/components/Icons";
import {
  CustomerAvatar,
  PaymentMethodDisplay,
  StatusBadge,
} from "@/components/UiPrimitives";
import {
  formatCurrency,
  formatDate,
  getIntervalLabel,
  getSubscriptionRenewalAmount,
} from "@/lib/calculations";
import type { Customer, PricingPlan, Product, Subscription } from "@/lib/types";

interface SubscribersTableProps {
  subscriptions: Subscription[];
  customerMap: Map<string, Customer>;
  planMap: Map<string, PricingPlan>;
  productMap: Map<string, Product>;
  onSelectSubscription: (sub: Subscription) => void;
  onSimulateRenewal: (subId: string) => void;
  onPause: (subId: string) => void;
  onResume: (subId: string) => void;
  onCancel: (subId: string) => void;
}

export function SubscribersTable({
  subscriptions,
  customerMap,
  planMap,
  productMap,
  onSelectSubscription,
  onSimulateRenewal,
  onPause,
  onResume,
  onCancel,
}: SubscribersTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-visible">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              <th className="py-3.5 px-6">Customer</th>
              <th className="py-3.5 px-4">Subscription</th>
              <th className="py-3.5 px-4">Product</th>
              <th className="py-3.5 px-4">Payment Method</th>
              <th className="py-3.5 px-4">Next Invoice On</th>
              <th className="py-3.5 px-4">Started</th>
              <th className="py-3.5 px-4">Renewal On</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {subscriptions.map((sub) => {
              const customer = customerMap.get(sub.customerId);
              const plan = planMap.get(sub.planId);
              const product = productMap.get(sub.productId);
              const renewalAmount = getSubscriptionRenewalAmount(sub, plan);

              return (
                <tr
                  key={sub.id}
                  onClick={() => {
                    setOpenMenuId(null);
                    onSelectSubscription(sub);
                  }}
                  className="hover:bg-slate-50/75 transition-colors cursor-pointer"
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <CustomerAvatar customer={customer} />
                      <div>
                        <p className="font-semibold text-slate-900">
                          {customer?.name ?? "Customer"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {customer?.email ?? "—"}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <p className="font-medium text-slate-800">
                      {plan?.name ?? "Plan"}
                    </p>
                    <p className="text-xs text-slate-400 tabular-nums">
                      {formatCurrency(renewalAmount)} /{" "}
                      {plan ? getIntervalLabel(plan.interval).toLowerCase() : "cycle"}
                    </p>
                  </td>

                  <td className="py-4 px-4">
                    <div className="inline-flex items-center gap-2">
                      <span className="text-slate-700">
                        {product?.name ?? "Platform"}
                      </span>
                      {sub.addonCount > 0 ? (
                        <span className="px-1.5 py-0.5 rounded border border-slate-200 text-[11px] font-medium text-slate-500 bg-white">
                          +{sub.addonCount}
                        </span>
                      ) : null}
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <PaymentMethodDisplay method={sub.paymentMethod} />
                  </td>

                  <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                    {sub.status === "cancelled"
                      ? "—"
                      : formatDate(sub.nextInvoiceDate)}
                  </td>

                  <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                    {formatDate(sub.startDate)}
                  </td>

                  <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                    {sub.status === "cancelled"
                      ? "—"
                      : formatDate(sub.nextBillingDate)}
                  </td>

                  <td className="py-4 px-4">
                    <StatusBadge status={sub.status} />
                  </td>

                  <td
                    className="py-4 px-4 text-right relative"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId((prev) => (prev === sub.id ? null : sub.id))
                      }
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                      aria-label={`Manage ${customer?.name ?? "subscription"}`}
                    >
                      <DotsVerticalIcon className="w-4 h-4" />
                    </button>

                    {openMenuId === sub.id ? (
                      <div className="absolute right-6 top-11 z-30 w-52 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 text-left text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            onSelectSubscription(sub);
                          }}
                          className="w-full px-3.5 py-2 hover:bg-slate-50 text-slate-700 font-medium"
                        >
                          Manage plan & history
                        </button>
                        {sub.status === "active" || sub.status === "past_due" ? (
                          <button
                            type="button"
                            onClick={() => {
                              onSimulateRenewal(sub.id);
                              setOpenMenuId(null);
                            }}
                            className="w-full px-3.5 py-2 hover:bg-emerald-50 text-emerald-700 font-medium"
                          >
                            Simulate renewal (Succeed)
                          </button>
                        ) : null}
                        {sub.status === "active" ? (
                          <button
                            type="button"
                            onClick={() => {
                              onPause(sub.id);
                              setOpenMenuId(null);
                            }}
                            className="w-full px-3.5 py-2 hover:bg-amber-50 text-amber-700 font-medium"
                          >
                            Pause subscription
                          </button>
                        ) : null}
                        {sub.status === "paused" ? (
                          <button
                            type="button"
                            onClick={() => {
                              onResume(sub.id);
                              setOpenMenuId(null);
                            }}
                            className="w-full px-3.5 py-2 hover:bg-emerald-50 text-emerald-700 font-medium"
                          >
                            Resume subscription
                          </button>
                        ) : null}
                        {sub.status !== "cancelled" ? (
                          <button
                            type="button"
                            onClick={() => {
                              onCancel(sub.id);
                              setOpenMenuId(null);
                            }}
                            className="w-full px-3.5 py-2 hover:bg-red-50 text-red-600 font-medium"
                          >
                            Cancel subscription
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </td>
                </tr>
              );
            })}

            {subscriptions.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-sm text-slate-500">
                  No subscriptions match the active filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
