"use client";

import React from "react";
import {
  CustomerAvatar,
  PaymentMethodDisplay,
  StatusBadge,
} from "@/components/UiPrimitives";
import { formatCurrency, formatDate } from "@/lib/calculations";
import type { Customer, Invoice, PaymentRecord, PaymentStatus } from "@/lib/types";

interface PaymentsTableProps {
  payments: PaymentRecord[];
  customerMap: Map<string, Customer>;
  invoiceMap: Map<string, Invoice>;
  onUpdateStatus: (paymentId: string, status: PaymentStatus) => void;
}

export function PaymentsTable({
  payments,
  customerMap,
  invoiceMap,
  onUpdateStatus,
}: PaymentsTableProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              <th className="py-3.5 px-6">Reference</th>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Invoice</th>
              <th className="py-3.5 px-4">Method</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4">Amount</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-6 text-right">Simulate Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {payments.map((pay) => {
              const customer = customerMap.get(pay.customerId);
              const invoice = invoiceMap.get(pay.invoiceId);

              return (
                <tr key={pay.id} className="hover:bg-slate-50/75">
                  <td className="py-4 px-6">
                    <p className="font-mono text-xs font-semibold text-slate-900">
                      {pay.reference}
                    </p>
                    {pay.note ? (
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[180px]">
                        {pay.note}
                      </p>
                    ) : null}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2.5">
                      <CustomerAvatar customer={customer} size="sm" />
                      <span className="font-medium text-slate-900">
                        {customer?.name ?? "Customer"}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-medium text-slate-700">
                    {invoice?.invoiceNumber ?? "—"}
                  </td>
                  <td className="py-4 px-4">
                    <PaymentMethodDisplay method={pay.method} />
                  </td>
                  <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                    {formatDate(pay.date)}
                  </td>
                  <td className="py-4 px-4 font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(pay.amount)}
                  </td>
                  <td className="py-4 px-4">
                    <StatusBadge status={pay.status} />
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {pay.status !== "succeeded" ? (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(pay.id, "succeeded")}
                          className="px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-medium"
                        >
                          {pay.status === "failed"
                            ? "Retry -> Succeeded"
                            : "Mark Succeeded"}
                        </button>
                      ) : null}
                      {pay.status === "pending" ? (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(pay.id, "failed")}
                          className="px-2.5 py-1 rounded-md bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium"
                        >
                          Mark Failed
                        </button>
                      ) : null}
                      {pay.status === "succeeded" ? (
                        <span className="text-xs text-slate-400">Settled</span>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}

            {payments.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-sm text-slate-500">
                  No payment records match your filter.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
