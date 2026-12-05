"use client";

import { useSearchParams } from "next/navigation";
import React, { Suspense, useMemo, useState } from "react";
import { useBilling } from "@/components/BillingProvider";
import { PlusIcon, SearchIcon } from "@/components/Icons";
import { PaymentsSummaryCards } from "@/components/payments/PaymentsSummaryCards";
import { PaymentsTable } from "@/components/payments/PaymentsTable";
import { RecordPaymentModal } from "@/components/payments/RecordPaymentModal";
import { FilterChip } from "@/components/UiPrimitives";
import type { PaymentStatus } from "@/lib/types";

function PaymentsPageContent() {
  const searchParams = useSearchParams();
  const queryInvoiceId = searchParams.get("invoiceId") ?? undefined;

  const { db, recordPayment, updatePaymentStatus } = useBilling();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "all">("all");
  const [modalOpen, setModalOpen] = useState(() => Boolean(queryInvoiceId));

  const customerMap = useMemo(
    () => new Map(db.customers.map((c) => [c.id, c])),
    [db.customers]
  );
  const invoiceMap = useMemo(
    () => new Map(db.invoices.map((i) => [i.id, i])),
    [db.invoices]
  );

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.payments
      .filter((pay) => {
        if (statusFilter !== "all" && pay.status !== statusFilter) return false;
        if (!q) return true;
        const customer = customerMap.get(pay.customerId);
        const inv = invoiceMap.get(pay.invoiceId);
        return (
          pay.reference.toLowerCase().includes(q) ||
          (customer?.name.toLowerCase().includes(q) ?? false) ||
          (inv?.invoiceNumber.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [db.payments, customerMap, invoiceMap, search, statusFilter]);

  const summary = useMemo(() => {
    const succeeded = db.payments.filter((p) => p.status === "succeeded");
    const pending = db.payments.filter((p) => p.status === "pending");
    const failed = db.payments.filter((p) => p.status === "failed");
    return {
      succeededTotal: succeeded.reduce((s, p) => s + p.amount, 0),
      succeededCount: succeeded.length,
      pendingTotal: pending.reduce((s, p) => s + p.amount, 0),
      pendingCount: pending.length,
      failedTotal: failed.reduce((s, p) => s + p.amount, 0),
      failedCount: failed.length,
    };
  }, [db.payments]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            Payment Records
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Record payments against invoices and simulate settlement status transitions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reference, customer, invoice..."
              className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1677ff]/20 focus:border-[#1677ff]"
            />
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white text-sm font-medium shadow-xs"
          >
            <span>Record Payment</span>
            <PlusIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      <PaymentsSummaryCards {...summary} />

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: "All Payments" },
            { key: "succeeded", label: "Succeeded" },
            { key: "pending", label: "Pending" },
            { key: "failed", label: "Failed" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              statusFilter === tab.key
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}

        {statusFilter !== "all" ? (
          <FilterChip
            label="Status"
            value={statusFilter}
            onClear={() => setStatusFilter("all")}
          />
        ) : null}
      </div>

      <PaymentsTable
        payments={filteredPayments}
        customerMap={customerMap}
        invoiceMap={invoiceMap}
        onUpdateStatus={updatePaymentStatus}
      />

      {modalOpen ? (
        <RecordPaymentModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          invoices={db.invoices}
          customerMap={customerMap}
          invoiceMap={invoiceMap}
          initialInvoiceId={queryInvoiceId}
          onSave={recordPayment}
        />
      ) : null}
    </div>
  );
}

export default function PaymentsPage() {
  return (
    <Suspense
      fallback={<div className="py-12 text-sm text-slate-500">Loading payments...</div>}
    >
      <PaymentsPageContent />
    </Suspense>
  );
}
