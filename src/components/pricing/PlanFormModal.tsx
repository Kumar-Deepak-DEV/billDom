"use client";

import React, { useState } from "react";
import { Modal } from "@/components/UiPrimitives";
import { getIntervalLabel } from "@/lib/calculations";
import type { BillingInterval, PricingPlan, Product } from "@/lib/types";

interface PlanFormModalProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
  editingPlan: PricingPlan | null;
  defaultProductId: string;
  onSave: (payload: {
    productId: string;
    name: string;
    tierLabel: string;
    amount: number;
    interval: BillingInterval;
    description: string;
    features: string[];
  }) => void;
}

export function PlanFormModal({
  open,
  onClose,
  products,
  editingPlan,
  defaultProductId,
  onSave,
}: PlanFormModalProps) {
  const [productId, setProductId] = useState(
    editingPlan?.productId ?? defaultProductId
  );
  const [name, setName] = useState(editingPlan?.name ?? "");
  const [tierLabel, setTierLabel] = useState(editingPlan?.tierLabel ?? "");
  const [amount, setAmount] = useState(
    editingPlan ? String(editingPlan.amount) : "490"
  );
  const [interval, setInterval] = useState<BillingInterval>(
    editingPlan?.interval ?? "monthly"
  );
  const [description, setDescription] = useState(editingPlan?.description ?? "");
  const [features, setFeatures] = useState(
    editingPlan?.features.join("\n") ?? "Unlimited invoices\nEmail notifications"
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !productId) return;
    onSave({
      productId,
      name: name.trim(),
      tierLabel:
        tierLabel.trim() || `${name.trim()} ${getIntervalLabel(interval)}`,
      amount: Math.max(0, Number.parseFloat(amount) || 0),
      interval,
      description: description.trim(),
      features: features
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingPlan ? "Edit Pricing Plan" : "Create Pricing Plan"}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Product
          </label>
          <select
            required
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Plan Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Growth"
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Display Subtitle
            </label>
            <input
              value={tierLabel}
              onChange={(e) => setTierLabel(e.target.value)}
              placeholder="e.g. Growth Monthly"
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Price (USD) *
            </label>
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Billing Interval
            </label>
            <select
              value={interval}
              onChange={(e) => setInterval(e.target.value as BillingInterval)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
              <option value="one_time">One-time</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Description
          </label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short summary of who this tier is for"
            className="w-full px-3 py-2 rounded-lg border border-slate-200"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Included Features (one per line)
          </label>
          <textarea
            rows={3}
            value={features}
            onChange={(e) => setFeatures(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white font-medium"
          >
            {editingPlan ? "Save Plan" : "Create Plan"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
