"use client";

import React from "react";
import { StatusBadge } from "@/components/UiPrimitives";
import { formatCurrency, getIntervalLabel } from "@/lib/calculations";
import type { PricingPlan, Product, Subscription } from "@/lib/types";

interface ProductSectionCardProps {
  product: Product;
  plans: PricingPlan[];
  subscriptions: Subscription[];
  onEditProduct: (product: Product) => void;
  onToggleProduct: (productId: string) => void;
  onAddPlan: (productId: string) => void;
  onEditPlan: (plan: PricingPlan) => void;
  onTogglePlan: (planId: string) => void;
}

export function ProductSectionCard({
  product,
  plans,
  subscriptions,
  onEditProduct,
  onToggleProduct,
  onAddPlan,
  onEditPlan,
  onTogglePlan,
}: ProductSectionCardProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50/50">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900">
              {product.name}
            </h2>
            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium">
              {product.category}
            </span>
            <StatusBadge status={product.enabled ? "enabled" : "disabled"} />
          </div>
          <p className="text-xs text-slate-500 mt-1">{product.description}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onEditProduct(product)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onToggleProduct(product.id)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              product.enabled
                ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            {product.enabled ? "Disable Product" : "Enable Product"}
          </button>
          <button
            type="button"
            onClick={() => onAddPlan(product.id)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
          >
            + Add Plan
          </button>
        </div>
      </div>

      <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {plans.map((plan) => {
          const activeCount = subscriptions.filter(
            (s) => s.planId === plan.id && s.status === "active"
          ).length;

          return (
            <div
              key={plan.id}
              className={`rounded-xl border p-4 flex flex-col justify-between transition-colors ${
                plan.enabled && product.enabled
                  ? "border-slate-200 bg-white"
                  : "border-slate-200/80 bg-slate-50/70 opacity-80"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-slate-400">{plan.tierLabel}</p>
                  </div>
                  <StatusBadge
                    status={
                      plan.enabled && product.enabled ? "enabled" : "disabled"
                    }
                  />
                </div>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-slate-900 tabular-nums">
                    {formatCurrency(plan.amount)}
                  </span>
                  <span className="text-xs text-slate-500">
                    / {getIntervalLabel(plan.interval).toLowerCase()}
                  </span>
                </div>

                {plan.description ? (
                  <p className="text-xs text-slate-500 mt-2">{plan.description}</p>
                ) : null}

                {plan.features.length > 0 ? (
                  <ul className="mt-3 space-y-1 text-xs text-slate-600">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <span className="text-emerald-600 font-bold">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">
                  {activeCount} active subscriber{activeCount === 1 ? "" : "s"}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEditPlan(plan)}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={!product.enabled}
                    onClick={() => onTogglePlan(plan.id)}
                    className="text-xs font-medium text-[#1677ff] hover:underline disabled:opacity-40"
                  >
                    {plan.enabled ? "Disable" : "Enable"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {plans.length === 0 ? (
          <p className="col-span-full text-xs text-slate-500 py-4 text-center">
            No pricing plans match the selected billing interval for this product.
          </p>
        ) : null}
      </div>
    </section>
  );
}
