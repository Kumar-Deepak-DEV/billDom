"use client";

import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useMemo, useState } from "react";
import { useBilling } from "@/components/BillingProvider";
import { CustomerDrawer } from "@/components/CustomerDrawer";
import { CustomerFormModal } from "@/components/customers/CustomerFormModal";
import { CustomersTable } from "@/components/customers/CustomersTable";
import { PlusIcon, SearchIcon } from "@/components/Icons";
import { FilterChip } from "@/components/UiPrimitives";
import type { Customer, CustomerSegment } from "@/lib/types";

function CustomersPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSegment = searchParams.get("segment") as CustomerSegment | null;

  const { db, createCustomer, updateCustomer, deleteCustomer } = useBilling();

  const [search, setSearch] = useState("");
  const segmentFilter: CustomerSegment | "all" = urlSegment ?? "all";
  const setSegmentFilter = (next: CustomerSegment | "all") => {
    router.replace(next === "all" ? "/customers" : `/customers?segment=${next}`);
  };

  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const activeCustomer = useMemo(
    () => db.customers.find((c) => c.id === selectedCustomerId) ?? null,
    [db.customers, selectedCustomerId]
  );

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.customers.filter((c) => {
      if (segmentFilter !== "all" && c.segment !== segmentFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.contactName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.address.city.toLowerCase().includes(q)
      );
    });
  }, [db.customers, search, segmentFilter]);

  const pageHeading =
    segmentFilter === "enterprise"
      ? "Enterprises"
      : segmentFilter === "partner"
        ? "Partners"
        : "Customers";

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            {pageHeading}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage billing profiles, contact details, and complete customer ledgers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers..."
              className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1677ff]/20 focus:border-[#1677ff]"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingCustomer(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white text-sm font-medium transition-colors shadow-xs"
          >
            <span>Add Customer</span>
            <PlusIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: "All Customers" },
            { key: "enterprise", label: "Enterprises" },
            { key: "subscriber", label: "Subscribers" },
            { key: "partner", label: "Partners" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setSegmentFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              segmentFilter === tab.key
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}

        {segmentFilter !== "all" ? (
          <FilterChip
            label="Segment"
            value={segmentFilter}
            onClear={() => setSegmentFilter("all")}
          />
        ) : null}
        {search ? (
          <FilterChip label="Search" value={search} onClear={() => setSearch("")} />
        ) : null}
      </div>

      <CustomersTable
        customers={filteredCustomers}
        payments={db.payments}
        subscriptions={db.subscriptions}
        onSelectCustomer={(c) => setSelectedCustomerId(c.id)}
        onEditCustomer={(c) => {
          setEditingCustomer(c);
          setFormOpen(true);
        }}
        onDeleteCustomer={(id) => {
          deleteCustomer(id);
          if (selectedCustomerId === id) setSelectedCustomerId(null);
        }}
      />

      <CustomerDrawer
        customer={activeCustomer}
        onClose={() => setSelectedCustomerId(null)}
        onEdit={(c) => {
          setEditingCustomer(c);
          setFormOpen(true);
        }}
      />

      {formOpen ? (
        <CustomerFormModal
          open={formOpen}
          onClose={() => setFormOpen(false)}
          editingCustomer={editingCustomer}
          defaultSegment={
            segmentFilter === "all" ? "subscriber" : segmentFilter
          }
          onSave={(payload) => {
            if (editingCustomer) {
              updateCustomer(editingCustomer.id, payload);
            } else {
              createCustomer(payload);
            }
          }}
        />
      ) : null}
    </div>
  );
}

export default function CustomersPage() {
  return (
    <Suspense
      fallback={<div className="py-12 text-sm text-slate-500">Loading customers...</div>}
    >
      <CustomersPageContent />
    </Suspense>
  );
}
