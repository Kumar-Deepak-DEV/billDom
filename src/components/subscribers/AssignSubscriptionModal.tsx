"use client";

import React, { useState } from "react";
import { Modal } from "@/components/UiPrimitives";
import { formatCurrency, getIntervalLabel, todayIso } from "@/lib/calculations";
import type { Customer, PricingPlan, Product } from "@/lib/types";

interface AssignSubscriptionModalProps {
  open: boolean;
  onClose: () => void;
  customers: Customer[];
  enabledPlans: PricingPlan[];
  productMap: Map<string, Product>;
  onAssign: (input: {
    customerId: string;
    planId: string;
    startDate: string;
    addonCount: number;
    generateInitialInvoice: boolean;
  }) => void;
}

export function AssignSubscriptionModal({
  open,
  onClose,
  customers,
  enabledPlans,
  productMap,
  onAssign,
}: AssignSubscriptionModalProps) {
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [planId, setPlanId] = useState(enabledPlans[0]?.id ?? "");
  const [startDate, setStartDate] = useState(todayIso());
  const [addonCount, setAddonCount] = useState(0);
  const [invoiceNow, setInvoiceNow] = useState(true);

  const selectedCustomer = customerId || customers[0]?.id || "";
  const selectedPlan = planId || enabledPlans[0]?.id || "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !selectedPlan) return;
    onAssign({
      customerId: selectedCustomer,
      planId: selectedPlan,
      startDate,
      addonCount,
      generateInitialInvoice: invoiceNow,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Assign Subscription"
      subtitle="Enroll a customer into an active pricing plan and schedule recurring renewals."
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Customer
          </label>
          <select
            required
            value={selectedCustomer}
            onChange={(e) => setCustomerId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.email})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Pricing Plan (Enabled plans only)
          </label>
          <select
            required
            value={selectedPlan}
            onChange={(e) => setPlanId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
          >
            {enabledPlans.map((pl) => {
              const product = productMap.get(pl.productId);
              return (
                <option key={pl.id} value={pl.id}>
                  {product?.name} — {pl.name} ({formatCurrency(pl.amount)} /{" "}
                  {getIntervalLabel(pl.interval)})
                </option>
              );
            })}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Add-on Seats / Modules
            </label>
            <input
              type="number"
              min={0}
              max={20}
              value={addonCount}
              onChange={(e) =>
                setAddonCount(Math.max(0, Number.parseInt(e.target.value || "0", 10)))
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700 pt-1">
          <input
            type="checkbox"
            checked={invoiceNow}
            onChange={(e) => setInvoiceNow(e.target.checked)}
            className="rounded border-slate-300 text-[#1677ff]"
          />
          <span>Generate initial pending invoice immediately</span>
        </label>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-medium hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white font-medium"
          >
            Assign Subscription
          </button>
        </div>
      </form>
    </Modal>
  );
}
