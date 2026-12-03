"use client";

import React, { useMemo, useState } from "react";
import { useBilling } from "@/components/BillingProvider";
import { FilterSlidersIcon, PlusIcon, SearchIcon } from "@/components/Icons";
import { AssignSubscriptionModal } from "@/components/subscribers/AssignSubscriptionModal";
import { SubscriberFiltersBar } from "@/components/subscribers/SubscriberFiltersBar";
import { SubscriberMetricsStrip } from "@/components/subscribers/SubscriberMetricsStrip";
import { SubscribersTable } from "@/components/subscribers/SubscribersTable";
import { SubscriptionDetailDrawer } from "@/components/subscribers/SubscriptionDetailDrawer";
import { computeDashboardMetrics, isCardPaymentMethod } from "@/lib/calculations";
import type { SubscriptionStatus } from "@/lib/types";

export default function SubscribersPage() {
  const {
    db,
    createSubscription,
    changeSubscriptionPlan,
    pauseSubscription,
    resumeSubscription,
    cancelSubscription,
    simulateRenewal,
  } = useBilling();

  const metrics = useMemo(() => computeDashboardMetrics(db), [db]);

  const [search, setSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [planFilter, setPlanFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<SubscriptionStatus | "all">("all");
  const [methodFilter, setMethodFilter] = useState<"all" | "card" | "bank">("all");
  const [showCurrencyChip, setShowCurrencyChip] = useState(true);
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);

  const customerMap = useMemo(
    () => new Map(db.customers.map((c) => [c.id, c])),
    [db.customers]
  );
  const planMap = useMemo(
    () => new Map(db.plans.map((p) => [p.id, p])),
    [db.plans]
  );
  const productMap = useMemo(
    () => new Map(db.products.map((pr) => [pr.id, pr])),
    [db.products]
  );

  const enabledPlans = useMemo(
    () =>
      db.plans.filter((pl) => {
        const product = productMap.get(pl.productId);
        return pl.enabled && product?.enabled;
      }),
    [db.plans, productMap]
  );

  const selectedSub = useMemo(
    () => db.subscriptions.find((s) => s.id === selectedSubId) ?? null,
    [db.subscriptions, selectedSubId]
  );

  const filteredSubscriptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.subscriptions.filter((sub) => {
      const customer = customerMap.get(sub.customerId);
      const plan = planMap.get(sub.planId);
      const product = productMap.get(sub.productId);

      if (planFilter !== "all" && sub.planId !== planFilter) return false;
      if (statusFilter !== "all" && sub.status !== statusFilter) return false;
      if (methodFilter === "card" && !isCardPaymentMethod(sub.paymentMethod)) {
        return false;
      }
      if (methodFilter === "bank" && isCardPaymentMethod(sub.paymentMethod)) {
        return false;
      }

      if (!q) return true;
      return (
        (customer?.name.toLowerCase().includes(q) ?? false) ||
        (customer?.email.toLowerCase().includes(q) ?? false) ||
        (plan?.name.toLowerCase().includes(q) ?? false) ||
        (product?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [
    db.subscriptions,
    customerMap,
    planMap,
    productMap,
    planFilter,
    statusFilter,
    methodFilter,
    search,
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
          Subscribers
        </h1>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1677ff]/20 focus:border-[#1677ff]"
            />
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors ${
              filtersOpen
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <span>Filters</span>
            <FilterSlidersIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setAssignOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white text-sm font-medium transition-colors shadow-xs"
          >
            <span>Assign Subscription</span>
            <PlusIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      <SubscriberFiltersBar
        filtersOpen={filtersOpen}
        plans={db.plans}
        planFilter={planFilter}
        onPlanFilterChange={setPlanFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        methodFilter={methodFilter}
        onMethodFilterChange={setMethodFilter}
        showCurrencyChip={showCurrencyChip}
        onDismissCurrencyChip={() => setShowCurrencyChip(false)}
      />

      <SubscriberMetricsStrip
        totalSubscribers={metrics.totalSubscribers}
        totalSubscriptionsCount={metrics.totalSubscriptionsCount}
        arr={metrics.arr}
        mrr={metrics.mrr}
        avgArrPerSubscriber={metrics.avgArrPerSubscriber}
        recordedRevenue={metrics.recordedRevenue}
        succeededCount={metrics.succeededCount}
        failedAmount={metrics.failedAmount}
        failedCount={metrics.failedCount}
        churnRate={metrics.churnRate}
        renewalRate={metrics.renewalRate}
      />

      <SubscribersTable
        subscriptions={filteredSubscriptions}
        customerMap={customerMap}
        planMap={planMap}
        productMap={productMap}
        onSelectSubscription={(sub) => setSelectedSubId(sub.id)}
        onSimulateRenewal={(subId) => simulateRenewal(subId, "succeed")}
        onPause={pauseSubscription}
        onResume={resumeSubscription}
        onCancel={cancelSubscription}
      />

      <AssignSubscriptionModal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        customers={db.customers}
        enabledPlans={enabledPlans}
        productMap={productMap}
        onAssign={createSubscription}
      />

      <SubscriptionDetailDrawer
        subscription={selectedSub}
        customer={selectedSub ? customerMap.get(selectedSub.customerId) : undefined}
        productMap={productMap}
        planMap={planMap}
        enabledPlans={enabledPlans}
        onClose={() => setSelectedSubId(null)}
        onChangePlan={changeSubscriptionPlan}
        onSimulateRenewal={simulateRenewal}
        onPause={pauseSubscription}
        onResume={resumeSubscription}
        onCancel={cancelSubscription}
      />
    </div>
  );
}
