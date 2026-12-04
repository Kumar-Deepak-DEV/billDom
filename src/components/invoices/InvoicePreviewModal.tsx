"use client";

import React from "react";
import { DownloadIcon } from "@/components/Icons";
import { Modal, StatusBadge } from "@/components/UiPrimitives";
import {
  calculateInvoiceTotals,
  formatCurrency,
  formatDate,
} from "@/lib/calculations";
import { downloadInvoicePdf } from "@/lib/pdf";
import type {
  BusinessSettings,
  Customer,
  Invoice,
  InvoiceStatus,
} from "@/lib/types";

interface InvoicePreviewModalProps {
  invoice: Invoice | null;
  customer: Customer | undefined;
  settings: BusinessSettings;
  onClose: () => void;
  onStatusChange: (status: InvoiceStatus) => void;
  onDelete: () => void;
}

export function InvoicePreviewModal({
  invoice,
  customer,
  settings,
  onClose,
  onStatusChange,
  onDelete,
}: InvoicePreviewModalProps) {
  const totals = invoice ? calculateInvoiceTotals(invoice) : null;

  return (
    <Modal
      open={Boolean(invoice)}
      onClose={onClose}
      title={invoice?.invoiceNumber ?? "Invoice"}
      subtitle="Printable & downloadable PDF invoice preview"
      maxWidthClass="max-w-2xl"
    >
      {invoice && totals ? (
        <div className="space-y-5 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <StatusBadge status={invoice.status} />
              <select
                value={invoice.status}
                onChange={(e) => onStatusChange(e.target.value as InvoiceStatus)}
                className="px-2.5 py-1 rounded-md border border-slate-200 text-xs bg-white"
              >
                <option value="draft">Draft</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => downloadInvoicePdf(invoice, customer, settings)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white text-xs font-medium"
              >
                <DownloadIcon className="w-4 h-4" />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-6 space-y-6 bg-white">
            <div className="flex justify-between items-start gap-4">
              <div>
                <p className="text-base font-bold text-slate-900">
                  {settings.companyName}
                </p>
                <p className="text-xs text-slate-500">{settings.companyEmail}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {settings.companyAddress}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1677ff]">
                  Invoice
                </p>
                <p className="text-base font-bold text-slate-900">
                  {invoice.invoiceNumber}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
              <div>
                <p className="text-slate-400 uppercase font-semibold mb-1">
                  Bill To
                </p>
                <p className="font-semibold text-slate-900 text-sm">
                  {customer?.name ?? "Customer"}
                </p>
                <p className="text-slate-600">{customer?.email}</p>
                {customer ? (
                  <p className="text-slate-500 mt-0.5">
                    {customer.address.line1}, {customer.address.city},{" "}
                    {customer.address.state} {customer.address.postalCode}
                  </p>
                ) : null}
              </div>
              <div className="text-right space-y-1">
                <p className="text-slate-500">
                  Issue Date:{" "}
                  <span className="font-semibold text-slate-900">
                    {formatDate(invoice.issueDate)}
                  </span>
                </p>
                <p className="text-slate-500">
                  Due Date:{" "}
                  <span className="font-semibold text-slate-900">
                    {formatDate(invoice.dueDate)}
                  </span>
                </p>
              </div>
            </div>

            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-y border-slate-200 bg-slate-50 text-slate-500 uppercase">
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-right">Qty</th>
                  <th className="py-2.5 px-3 text-right">Unit Price</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoice.lineItems.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 px-3 text-slate-800">
                      {item.description}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums">
                      {formatCurrency(item.unitPrice)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end">
              <div className="w-60 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums">
                    {formatCurrency(totals.subtotal)}
                  </span>
                </div>
                {totals.discountAmount > 0 ? (
                  <div className="flex justify-between text-emerald-700">
                    <span>
                      Discount
                      {invoice.discountType === "percent"
                        ? ` (${invoice.discountValue}%)`
                        : ""}
                    </span>
                    <span className="tabular-nums">
                      -{formatCurrency(totals.discountAmount)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between text-slate-600">
                  <span>Tax ({invoice.taxRate}%)</span>
                  <span className="tabular-nums">
                    {formatCurrency(totals.taxAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total</span>
                  <span className="tabular-nums text-[#1677ff]">
                    {formatCurrency(totals.total)}
                  </span>
                </div>
              </div>
            </div>

            {invoice.notes ? (
              <p className="text-xs text-slate-500 pt-3 border-t border-slate-100">
                Note: {invoice.notes}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
