"use client";

import React, { useState } from "react";
import { DotsVerticalIcon } from "@/components/Icons";
import { CustomerAvatar, PaymentMethodDisplay } from "@/components/UiPrimitives";
import { formatCurrency, formatDate } from "@/lib/calculations";
import type { Customer, PaymentRecord, Subscription } from "@/lib/types";

interface CustomersTableProps {
  customers: Customer[];
  payments: PaymentRecord[];
  subscriptions: Subscription[];
  onSelectCustomer: (customer: Customer) => void;
  onEditCustomer: (customer: Customer) => void;
  onDeleteCustomer: (customerId: string) => void;
}

export function CustomersTable({
  customers,
  payments,
  subscriptions,
  onSelectCustomer,
  onEditCustomer,
  onDeleteCustomer,
}: CustomersTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-visible">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              <th className="py-3.5 px-6">Customer</th>
              <th className="py-3.5 px-4">Contact & Phone</th>
              <th className="py-3.5 px-4">Billing Address</th>
              <th className="py-3.5 px-4">Segment</th>
              <th className="py-3.5 px-4">Payment Method</th>
              <th className="py-3.5 px-4">Total Paid</th>
              <th className="py-3.5 px-4">Created</th>
              <th className="py-3.5 px-4 text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {customers.map((customer) => {
              const paidTotal = payments
                .filter(
                  (p) => p.customerId === customer.id && p.status === "succeeded"
                )
                .reduce((sum, p) => sum + p.amount, 0);
              const subCount = subscriptions.filter(
                (s) => s.customerId === customer.id && s.status === "active"
              ).length;

              return (
                <tr
                  key={customer.id}
                  className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                  onClick={() => {
                    setOpenMenuId(null);
                    onSelectCustomer(customer);
                  }}
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <CustomerAvatar customer={customer} />
                      <div>
                        <p className="font-semibold text-slate-900">
                          {customer.name}
                        </p>
                        <p className="text-xs text-slate-500">{customer.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <p className="text-slate-800 font-medium">
                      {customer.contactName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {customer.phone || "—"}
                    </p>
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-600 max-w-[220px]">
                    <p className="truncate">{customer.address.line1 || "—"}</p>
                    <p className="text-slate-400 truncate">
                      {[customer.address.city, customer.address.state]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium capitalize">
                      {customer.segment}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {subCount} active plan{subCount === 1 ? "" : "s"}
                    </p>
                  </td>
                  <td className="py-4 px-4">
                    <PaymentMethodDisplay method={customer.defaultPaymentMethod} />
                  </td>
                  <td className="py-4 px-4 font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(paidTotal)}
                  </td>
                  <td className="py-4 px-4 text-slate-500 whitespace-nowrap">
                    {formatDate(customer.createdAt)}
                  </td>
                  <td
                    className="py-4 px-4 text-right relative"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId((prev) =>
                          prev === customer.id ? null : customer.id
                        )
                      }
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                      aria-label={`Actions for ${customer.name}`}
                    >
                      <DotsVerticalIcon className="w-4 h-4" />
                    </button>

                    {openMenuId === customer.id ? (
                      <div className="absolute right-6 top-11 z-30 w-44 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 text-left text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectCustomer(customer);
                            setOpenMenuId(null);
                          }}
                          className="w-full px-3.5 py-2 hover:bg-slate-50 text-slate-700 font-medium"
                        >
                          View billing history
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onEditCustomer(customer);
                            setOpenMenuId(null);
                          }}
                          className="w-full px-3.5 py-2 hover:bg-slate-50 text-slate-700 font-medium"
                        >
                          Edit profile
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCustomer(customer.id);
                            setOpenMenuId(null);
                          }}
                          className="w-full px-3.5 py-2 hover:bg-red-50 text-red-600 font-medium"
                        >
                          Delete customer
                        </button>
                      </div>
                    ) : null}
                  </td>
                </tr>
              );
            })}
            {customers.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-sm text-slate-500">
                  No customers match your current filter.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
