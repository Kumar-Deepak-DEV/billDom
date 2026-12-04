"use client";

import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useMemo, useState } from "react";
import { useBilling } from "@/components/BillingProvider";
import { PlusIcon, SearchIcon } from "@/components/Icons";
import { CreateInvoiceModal } from "@/components/invoices/CreateInvoiceModal";
import { InvoicePreviewModal } from "@/components/invoices/InvoicePreviewModal";
import { InvoicesTable } from "@/components/invoices/InvoicesTable";
import { FilterChip } from "@/components/UiPrimitives";
import type { Invoice, InvoiceStatus } from "@/lib/types";

function InvoicesPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlStatus = searchParams.get("status") as InvoiceStatus | null;

  const { db, createInvoice, updateInvoiceStatus, deleteInvoice } = useBilling();

  const [search, setSearch] = useState("");
  const statusFilter: InvoiceStatus | "all" = urlStatus ?? "all";
  const setStatusFilter = (next: InvoiceStatus | "all") => {
    router.replace(next === "all" ? "/invoices" : `/invoices?status=${next}`);
  };

  const [createOpen, setCreateOpen] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);

  const customerMap = useMemo(
    () => new Map(db.customers.map((c) => [c.id, c])),
    [db.customers]
  );

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.invoices
      .filter((inv) => {
        if (statusFilter !== "all" && inv.status !== statusFilter) return false;
        if (!q) return true;
        const customer = customerMap.get(inv.customerId);
        return (
          inv.invoiceNumber.toLowerCase().includes(q) ||
          (customer?.name.toLowerCase().includes(q) ?? false) ||
          (customer?.email.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate));
  }, [db.invoices, customerMap, search, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            Invoices
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create itemized invoices for subscriptions or one-time services and download ready-to-send PDFs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice or customer..."
              className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1677ff]/20 focus:border-[#1677ff]"
            />
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white text-sm font-medium shadow-xs"
          >
            <span>Create Invoice</span>
            <PlusIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: "All Invoices" },
            { key: "draft", label: "Draft" },
            { key: "pending", label: "Pending" },
            { key: "paid", label: "Paid" },
            { key: "overdue", label: "Overdue" },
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

      <InvoicesTable
        invoices={filteredInvoices}
        customerMap={customerMap}
        settings={db.settings}
        onPreview={setPreviewInvoice}
      />

      {createOpen ? (
        <CreateInvoiceModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          customers={db.customers}
          subscriptions={db.subscriptions}
          plans={db.plans}
          products={db.products}
          existingInvoices={db.invoices}
          invoicePrefix={db.settings.invoicePrefix}
          defaultTaxRate={db.settings.defaultTaxRate}
          onCreate={createInvoice}
        />
      ) : null}

      <InvoicePreviewModal
        invoice={previewInvoice}
        customer={
          previewInvoice ? customerMap.get(previewInvoice.customerId) : undefined
        }
        settings={db.settings}
        onClose={() => setPreviewInvoice(null)}
        onStatusChange={(next) => {
          if (!previewInvoice) return;
          updateInvoiceStatus(previewInvoice.id, next);
          setPreviewInvoice({ ...previewInvoice, status: next });
        }}
        onDelete={() => {
          if (!previewInvoice) return;
          deleteInvoice(previewInvoice.id);
          setPreviewInvoice(null);
        }}
      />
    </div>
  );
}

export default function InvoicesPage() {
  return (
    <Suspense
      fallback={<div className="py-12 text-sm text-slate-500">Loading invoices...</div>}
    >
      <InvoicesPageContent />
    </Suspense>
  );
}
