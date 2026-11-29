"use client";

import Link from "next/link";
import React from "react";
import { CustomerAvatar, StatusBadge } from "@/components/UiPrimitives";
import {
  calculateInvoiceTotals,
  formatCurrency,
  formatDate,
} from "@/lib/calculations";
import type { Customer, Invoice } from "@/lib/types";

interface AttentionInvoicesCardProps {
  invoices: Invoice[];
  customerMap: Map<string, Customer>;
}

export function AttentionInvoicesCard({
  invoices,
  customerMap,
}: AttentionInvoicesCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Pending & Overdue Invoices
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Invoices awaiting collection or simulated payment settlement
          </p>
        </div>
        <Link
          href="/invoices"
          className="text-xs font-medium text-[#1677ff] hover:underline"
        >
          Manage invoices →
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              <th className="py-3 px-6">Invoice</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Due Date</th>
              <th className="py-3 px-4">Amount</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {invoices.map((inv) => {
              const customer = customerMap.get(inv.customerId);
              const { total } = calculateInvoiceTotals(inv);
              return (
                <tr key={inv.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-6 font-medium text-slate-900">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <CustomerAvatar customer={customer} size="sm" />
                      <span className="text-slate-700 font-medium">
                        {customer?.name ?? "Unknown"}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {formatDate(inv.dueDate)}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(total)}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <Link
                      href={`/payments?invoiceId=${inv.id}`}
                      className="text-xs font-medium text-[#1677ff] hover:underline"
                    >
                      Record payment
                    </Link>
                  </td>
                </tr>
              );
            })}
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                  No pending or overdue invoices right now.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
