"use client";

import React, { useMemo } from "react";
import { useBilling } from "./BillingProvider";
import { DownloadIcon } from "./Icons";
import {
  CustomerAvatar,
  PaymentMethodDisplay,
  SlideOverDrawer,
  StatusBadge,
} from "./UiPrimitives";
import {
  calculateInvoiceTotals,
  formatCurrency,
  formatDate,
  getIntervalLabel,
} from "@/lib/calculations";
import { downloadInvoicePdf } from "@/lib/pdf";
import type { Customer } from "@/lib/types";

export function CustomerDrawer({
  customer,
  onClose,
  onEdit,
}: {
  customer: Customer | null;
  onClose: () => void;
  onEdit: (customer: Customer) => void;
}) {
  const { db } = useBilling();

  const customerSubs = useMemo(
    () =>
      customer
        ? db.subscriptions.filter((s) => s.customerId === customer.id)
        : [],
    [customer, db.subscriptions]
  );

  const customerInvoices = useMemo(
    () =>
      customer
        ? db.invoices
            .filter((i) => i.customerId === customer.id)
            .sort((a, b) => b.issueDate.localeCompare(a.issueDate))
        : [],
    [customer, db.invoices]
  );

  const customerPayments = useMemo(
    () =>
      customer
        ? db.payments
            .filter((p) => p.customerId === customer.id)
            .sort((a, b) => b.date.localeCompare(a.date))
        : [],
    [customer, db.payments]
  );

  const totalCollected = useMemo(
    () =>
      customerPayments
        .filter((p) => p.status === "succeeded")
        .reduce((sum, p) => sum + p.amount, 0),
    [customerPayments]
  );

  return (
    <SlideOverDrawer
      open={Boolean(customer)}
      onClose={onClose}
      title={customer?.name ?? "Customer"}
      subtitle={customer ? `${customer.contactName} • ${customer.email}` : undefined}
    >
      {customer ? (
        <div className="space-y-6">
          {/* Profile Summary Card */}
          <div className="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <CustomerAvatar customer={customer} size="lg" />
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-slate-900">{customer.name}</p>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium capitalize">
                    {customer.segment}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{customer.phone}</p>
                <p className="text-xs text-slate-500">
                  {customer.address.line1}, {customer.address.city},{" "}
                  {customer.address.state} {customer.address.postalCode},{" "}
                  {customer.address.country}
                </p>
                <div className="pt-1">
                  <PaymentMethodDisplay method={customer.defaultPaymentMethod} />
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onEdit(customer)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 shrink-0"
            >
              Edit Profile
            </button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="text-[11px] text-slate-500">Lifetime Paid</p>
              <p className="text-base font-bold text-slate-900 mt-1 tabular-nums">
                {formatCurrency(totalCollected)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="text-[11px] text-slate-500">Subscriptions</p>
              <p className="text-base font-bold text-slate-900 mt-1 tabular-nums">
                {customerSubs.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="text-[11px] text-slate-500">Invoices</p>
              <p className="text-base font-bold text-slate-900 mt-1 tabular-nums">
                {customerInvoices.length}
              </p>
            </div>
          </div>

          {/* Subscriptions */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              Subscriptions
            </h3>
            <div className="space-y-2.5">
              {customerSubs.map((sub) => {
                const plan = db.plans.find((p) => p.id === sub.planId);
                const product = db.products.find((pr) => pr.id === sub.productId);
                return (
                  <div
                    key={sub.id}
                    className="rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {product?.name ?? "Product"} — {plan?.name ?? "Plan"}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {plan ? `${formatCurrency(plan.amount)} / ${getIntervalLabel(plan.interval)}` : "—"}
                        {" • "}Next renewal {formatDate(sub.nextBillingDate)}
                      </p>
                    </div>
                    <StatusBadge status={sub.status} />
                  </div>
                );
              })}
              {customerSubs.length === 0 ? (
                <p className="text-xs text-slate-500 rounded-lg border border-dashed border-slate-200 p-4 text-center">
                  No subscriptions assigned yet.
                </p>
              ) : null}
            </div>
          </section>

          {/* Invoices */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              Invoices
            </h3>
            <div className="rounded-xl border border-slate-200 divide-y divide-slate-100">
              {customerInvoices.map((inv) => {
                const { total } = calculateInvoiceTotals(inv);
                return (
                  <div
                    key={inv.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{inv.invoiceNumber}</p>
                      <p className="text-xs text-slate-500">
                        Issued {formatDate(inv.issueDate)} • Due {formatDate(inv.dueDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(total)}
                      </span>
                      <StatusBadge status={inv.status} />
                      <button
                        type="button"
                        onClick={() =>
                          downloadInvoicePdf(inv, customer, db.settings)
                        }
                        title="Download PDF"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                      >
                        <DownloadIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
              {customerInvoices.length === 0 ? (
                <p className="text-xs text-slate-500 p-4 text-center">
                  No invoices generated for this customer.
                </p>
              ) : null}
            </div>
          </section>

          {/* Payment History */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              Payment History
            </h3>
            <div className="rounded-xl border border-slate-200 divide-y divide-slate-100">
              {customerPayments.map((pay) => (
                <div
                  key={pay.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-900">{pay.reference}</p>
                    <p className="text-xs text-slate-500">
                      {formatDate(pay.date)} • {pay.method.label}
                      {pay.method.last4 ? ` •••• ${pay.method.last4}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(pay.amount)}
                    </span>
                    <StatusBadge status={pay.status} />
                  </div>
                </div>
              ))}
              {customerPayments.length === 0 ? (
                <p className="text-xs text-slate-500 p-4 text-center">
                  No payment records logged yet.
                </p>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}
    </SlideOverDrawer>
  );
}
