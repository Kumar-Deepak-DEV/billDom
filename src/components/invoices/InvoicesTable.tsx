"use client";

import Link from "next/link";
import React from "react";
import { DownloadIcon } from "@/components/Icons";
import { CustomerAvatar, StatusBadge } from "@/components/UiPrimitives";
import {
  calculateInvoiceTotals,
  formatCurrency,
  formatDate,
} from "@/lib/calculations";
import { downloadInvoicePdf } from "@/lib/pdf";
import type { BusinessSettings, Customer, Invoice } from "@/lib/types";

interface InvoicesTableProps {
  invoices: Invoice[];
  customerMap: Map<string, Customer>;
  settings: BusinessSettings;
  onPreview: (invoice: Invoice) => void;
}

export function InvoicesTable({
  invoices,
  customerMap,
  settings,
  onPreview,
}: InvoicesTableProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              <th className="py-3.5 px-6">Invoice #</th>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Type</th>
              <th className="py-3.5 px-4">Issued</th>
              <th className="py-3.5 px-4">Due Date</th>
              <th className="py-3.5 px-4">Total</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {invoices.map((inv) => {
              const customer = customerMap.get(inv.customerId);
              const totals = calculateInvoiceTotals(inv);
              return (
                <tr
                  key={inv.id}
                  className="hover:bg-slate-50/75 transition-colors"
                >
                  <td className="py-4 px-6 font-semibold text-slate-900">
                    <button
                      type="button"
                      onClick={() => onPreview(inv)}
                      className="hover:text-[#1677ff] hover:underline"
                    >
                      {inv.invoiceNumber}
                    </button>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2.5">
                      <CustomerAvatar customer={customer} size="sm" />
                      <div>
                        <p className="font-medium text-slate-900">
                          {customer?.name ?? "Customer"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {customer?.email ?? "—"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-600">
                    {inv.subscriptionId ? "Subscription" : "One-time"}
                    <span className="text-slate-400">
                      {" "}
                      • {inv.lineItems.length} item
                      {inv.lineItems.length === 1 ? "" : "s"}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                    {formatDate(inv.issueDate)}
                  </td>
                  <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                    {formatDate(inv.dueDate)}
                  </td>
                  <td className="py-4 px-4 font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(totals.total)}
                  </td>
                  <td className="py-4 px-4">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPreview(inv)}
                        className="px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadInvoicePdf(inv, customer, settings)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        title="Download PDF"
                      >
                        <DownloadIcon className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      {inv.status !== "paid" ? (
                        <Link
                          href={`/payments?invoiceId=${inv.id}`}
                          className="px-2.5 py-1 rounded-md bg-[#1677ff]/10 text-[#1677ff] text-xs font-medium hover:bg-[#1677ff]/20"
                        >
                          Pay
                        </Link>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}

            {invoices.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-sm text-slate-500">
                  No invoices found matching your filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
