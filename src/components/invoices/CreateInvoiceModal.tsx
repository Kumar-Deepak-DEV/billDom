"use client";

import React, { useMemo, useState } from "react";
import { Modal } from "@/components/UiPrimitives";
import {
  addDaysToDate,
  calculateInvoiceTotals,
  formatCurrency,
  generateNextInvoiceNumber,
  todayIso,
} from "@/lib/calculations";
import type {
  Customer,
  Invoice,
  InvoiceLineItem,
  InvoiceStatus,
  PricingPlan,
  Product,
  Subscription,
} from "@/lib/types";

interface CreateInvoiceModalProps {
  open: boolean;
  onClose: () => void;
  customers: Customer[];
  subscriptions: Subscription[];
  plans: PricingPlan[];
  products: Product[];
  existingInvoices: Invoice[];
  invoicePrefix: string;
  defaultTaxRate: number;
  onCreate: (
    input: Omit<Invoice, "id" | "invoiceNumber"> & { invoiceNumber?: string }
  ) => void;
}

export function CreateInvoiceModal({
  open,
  onClose,
  customers,
  subscriptions,
  plans,
  products,
  existingInvoices,
  invoicePrefix,
  defaultTaxRate,
  onCreate,
}: CreateInvoiceModalProps) {
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [subscriptionId, setSubscriptionId] = useState("");
  const [issueDate, setIssueDate] = useState(todayIso());
  const [dueDate, setDueDate] = useState(addDaysToDate(todayIso(), 14));
  const [status, setStatus] = useState<InvoiceStatus>("pending");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("fixed");
  const [discountValue, setDiscountValue] = useState("0");
  const [taxRate, setTaxRate] = useState(String(defaultTaxRate));
  const [notes, setNotes] = useState("");
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([
    {
      id: "new_1",
      description: "Platform — Professional Monthly Plan",
      quantity: 1,
      unitPrice: 1490,
    },
  ]);

  const activeCustomerId = customerId || customers[0]?.id || "";
  const customerSubs = subscriptions.filter(
    (s) => s.customerId === activeCustomerId && s.status !== "cancelled"
  );

  const draftTotals = useMemo(
    () =>
      calculateInvoiceTotals({
        lineItems,
        discountType,
        discountValue: Number.parseFloat(discountValue) || 0,
        taxRate: Number.parseFloat(taxRate) || 0,
      }),
    [lineItems, discountType, discountValue, taxRate]
  );

  const handleLinkSubscription = (subId: string) => {
    setSubscriptionId(subId);
    if (!subId) return;
    const sub = subscriptions.find((s) => s.id === subId);
    if (!sub) return;
    const plan = plans.find((p) => p.id === sub.planId);
    const product = products.find((pr) => pr.id === sub.productId);
    if (plan && product) {
      setLineItems([
        {
          id: `li_${Date.now()}`,
          description: `${product.name} — ${plan.name} (${plan.tierLabel})`,
          quantity: 1,
          unitPrice: plan.amount,
          productId: product.id,
          planId: plan.id,
        },
      ]);
    }
  };

  const addLineItem = () => {
    setLineItems((prev) => [
      ...prev,
      {
        id: `li_${Date.now()}_${prev.length}`,
        description: "",
        quantity: 1,
        unitPrice: 0,
      },
    ]);
  };

  const updateLineItem = (idx: number, patch: Partial<InvoiceLineItem>) => {
    setLineItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const removeLineItem = (idx: number) => {
    setLineItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = lineItems.filter((item) => item.description.trim());
    if (!activeCustomerId || validItems.length === 0) return;

    onCreate({
      customerId: activeCustomerId,
      subscriptionId: subscriptionId || undefined,
      issueDate,
      dueDate,
      status,
      lineItems: validItems,
      discountType,
      discountValue: Math.max(0, Number.parseFloat(discountValue) || 0),
      taxRate: Math.max(0, Number.parseFloat(taxRate) || 0),
      notes: notes.trim() || undefined,
      currency: "USD",
    });
    onClose();
  };

  const nextNumber = generateNextInvoiceNumber(existingInvoices, invoicePrefix);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Create Invoice (${nextNumber})`}
      subtitle="Add multiple line items, apply discounts and taxes, and save as Draft or Pending."
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Customer *
            </label>
            <select
              required
              value={activeCustomerId}
              onChange={(e) => {
                setCustomerId(e.target.value);
                setSubscriptionId("");
              }}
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
              Link Subscription (Optional)
            </label>
            <select
              value={subscriptionId}
              onChange={(e) => handleLinkSubscription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              <option value="">One-time / Custom Invoice</option>
              {customerSubs.map((sub) => {
                const plan = plans.find((p) => p.id === sub.planId);
                return (
                  <option key={sub.id} value={sub.id}>
                    {plan?.name} ({formatCurrency(plan?.amount ?? 0)})
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Issue Date
            </label>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Initial Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              <option value="draft">Draft</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-700">Line Items</p>
            <div className="flex items-center gap-2">
              <select
                defaultValue=""
                onChange={(e) => {
                  const plan = plans.find((p) => p.id === e.target.value);
                  if (!plan) return;
                  const prod = products.find((pr) => pr.id === plan.productId);
                  setLineItems((prev) => [
                    ...prev,
                    {
                      id: `li_${Date.now()}`,
                      description: `${prod?.name ?? "Product"} — ${plan.name}`,
                      quantity: 1,
                      unitPrice: plan.amount,
                      productId: prod?.id,
                      planId: plan.id,
                    },
                  ]);
                  e.target.value = "";
                }}
                className="px-2.5 py-1 rounded-md border border-slate-200 text-xs bg-white text-slate-600"
              >
                <option value="">+ Quick add from plan...</option>
                {plans
                  .filter((p) => p.enabled)
                  .map((pl) => (
                    <option key={pl.id} value={pl.id}>
                      {pl.name} ({formatCurrency(pl.amount)})
                    </option>
                  ))}
              </select>
              <button
                type="button"
                onClick={addLineItem}
                className="text-xs font-medium text-[#1677ff] hover:underline"
              >
                + Add Row
              </button>
            </div>
          </div>

          {lineItems.map((item, idx) => (
            <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
              <input
                required
                value={item.description}
                onChange={(e) =>
                  updateLineItem(idx, { description: e.target.value })
                }
                placeholder="Item or service description"
                className="col-span-6 px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) =>
                  updateLineItem(idx, {
                    quantity: Math.max(1, Number.parseInt(e.target.value || "1", 10)),
                  })
                }
                className="col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-right"
              />
              <input
                type="number"
                min={0}
                step="0.01"
                value={item.unitPrice}
                onChange={(e) =>
                  updateLineItem(idx, {
                    unitPrice: Math.max(0, Number.parseFloat(e.target.value || "0")),
                  })
                }
                className="col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-right"
              />
              <button
                type="button"
                onClick={() => removeLineItem(idx)}
                className="col-span-1 text-center text-xs text-slate-400 hover:text-red-600"
                title="Remove item"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Discount Type
            </label>
            <select
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as "percent" | "fixed")
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              <option value="fixed">Fixed ($ USD)</option>
              <option value="percent">Percentage (%)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Discount Value
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Tax Rate (%)
            </label>
            <input
              type="number"
              min={0}
              step="0.1"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Notes (Optional)
          </label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Payment terms or note for PDF invoice"
            className="w-full px-3 py-2 rounded-lg border border-slate-200"
          />
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="tabular-nums font-medium">
              {formatCurrency(draftTotals.subtotal)}
            </span>
          </div>
          {draftTotals.discountAmount > 0 ? (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span className="tabular-nums">
                -{formatCurrency(draftTotals.discountAmount)}
              </span>
            </div>
          ) : null}
          <div className="flex justify-between text-slate-600">
            <span>Tax ({taxRate || 0}%)</span>
            <span className="tabular-nums">
              {formatCurrency(draftTotals.taxAmount)}
            </span>
          </div>
          <div className="flex justify-between text-sm font-bold text-slate-900 pt-1.5 border-t border-slate-200">
            <span>Total</span>
            <span className="tabular-nums">{formatCurrency(draftTotals.total)}</span>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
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
            Generate Invoice
          </button>
        </div>
      </form>
    </Modal>
  );
}
