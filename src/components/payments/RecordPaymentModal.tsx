"use client";

import React, { useState } from "react";
import { Modal } from "@/components/UiPrimitives";
import {
  calculateInvoiceTotals,
  formatCurrency,
  todayIso,
} from "@/lib/calculations";
import type {
  Customer,
  Invoice,
  PaymentMethodKind,
  PaymentMethodSummary,
  PaymentStatus,
} from "@/lib/types";

const PAYMENT_METHODS: Array<{ kind: PaymentMethodKind; label: string }> = [
  { kind: "mastercard", label: "Mastercard" },
  { kind: "visa", label: "Visa" },
  { kind: "amex", label: "Amex" },
  { kind: "apple_pay", label: "Apple Pay" },
  { kind: "ach", label: "ACH Transfer" },
  { kind: "bank_transfer", label: "Bank Transfer" },
  { kind: "manual", label: "Manual / Check" },
];

interface RecordPaymentModalProps {
  open: boolean;
  onClose: () => void;
  invoices: Invoice[];
  customerMap: Map<string, Customer>;
  invoiceMap: Map<string, Invoice>;
  initialInvoiceId?: string;
  onSave: (input: {
    invoiceId: string;
    amount: number;
    date: string;
    method: PaymentMethodSummary;
    status: PaymentStatus;
    note?: string;
  }) => void;
}

export function RecordPaymentModal({
  open,
  onClose,
  invoices,
  customerMap,
  invoiceMap,
  initialInvoiceId,
  onSave,
}: RecordPaymentModalProps) {
  const defaultInv =
    (initialInvoiceId ? invoiceMap.get(initialInvoiceId) : undefined) ??
    invoices.find((i) => i.status !== "paid") ??
    invoices[0];
  const defaultCust = defaultInv ? customerMap.get(defaultInv.customerId) : undefined;

  const [invoiceId, setInvoiceId] = useState(defaultInv?.id ?? "");
  const [amount, setAmount] = useState(
    defaultInv ? calculateInvoiceTotals(defaultInv).total.toFixed(2) : ""
  );
  const [date, setDate] = useState(todayIso());
  const [methodKind, setMethodKind] = useState<PaymentMethodKind>(
    defaultCust?.defaultPaymentMethod.kind ?? "visa"
  );
  const [last4, setLast4] = useState(defaultCust?.defaultPaymentMethod.last4 ?? "");
  const [status, setStatus] = useState<PaymentStatus>("succeeded");
  const [note, setNote] = useState("");

  const handleInvoiceSelect = (nextInvId: string) => {
    setInvoiceId(nextInvId);
    const inv = invoiceMap.get(nextInvId);
    if (!inv) return;
    setAmount(calculateInvoiceTotals(inv).total.toFixed(2));
    const cust = customerMap.get(inv.customerId);
    if (cust) {
      setMethodKind(cust.defaultPaymentMethod.kind);
      setLast4(cust.defaultPaymentMethod.last4 ?? "");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceId) return;
    const methodLabel =
      PAYMENT_METHODS.find((m) => m.kind === methodKind)?.label ?? "Card";
    onSave({
      invoiceId,
      amount: Math.max(0, Number.parseFloat(amount) || 0),
      date,
      method: {
        kind: methodKind,
        label: methodLabel,
        last4: last4.replace(/\D/g, "").slice(0, 4) || undefined,
      },
      status,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record Payment"
      subtitle="Log a simulated payment against an invoice. Never enter real card numbers, CVVs, or bank credentials."
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Invoice *
          </label>
          <select
            required
            value={invoiceId}
            onChange={(e) => handleInvoiceSelect(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
          >
            {invoices.map((inv) => {
              const cust = customerMap.get(inv.customerId);
              const { total } = calculateInvoiceTotals(inv);
              return (
                <option key={inv.id} value={inv.id}>
                  {inv.invoiceNumber} — {cust?.name} ({formatCurrency(total)}) [
                  {inv.status.toUpperCase()}]
                </option>
              );
            })}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Payment Amount (USD) *
            </label>
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Payment Date *
            </label>
            <input
              required
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Payment Method
            </label>
            <select
              value={methodKind}
              onChange={(e) => setMethodKind(e.target.value as PaymentMethodKind)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m.kind} value={m.kind}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Display Suffix (4 digits max)
            </label>
            <input
              maxLength={4}
              value={last4}
              onChange={(e) =>
                setLast4(e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              placeholder="e.g. 4242"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Simulated Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as PaymentStatus)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
          >
            <option value="succeeded">Succeeded (Marks invoice Paid)</option>
            <option value="pending">Pending (Awaiting clearing)</option>
            <option value="failed">Failed (Simulated decline)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Internal Note
          </label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional settlement reference or memo"
            className="w-full px-3 py-2 rounded-lg border border-slate-200"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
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
            Save Payment Record
          </button>
        </div>
      </form>
    </Modal>
  );
}
