"use client";

import Link from "next/link";
import React from "react";
import { CustomerAvatar, StatusBadge } from "@/components/UiPrimitives";
import {
  formatCurrency,
  formatDate,
  getSubscriptionRenewalAmount,
} from "@/lib/calculations";
import type { Customer, PricingPlan, Subscription } from "@/lib/types";

interface UpcomingRenewalsCardProps {
  renewals: Subscription[];
  customerMap: Map<string, Customer>;
  planMap: Map<string, PricingPlan>;
}

export function UpcomingRenewalsCard({
  renewals,
  customerMap,
  planMap,
}: UpcomingRenewalsCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Upcoming Renewals
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Next scheduled subscription charges
          </p>
        </div>
        <Link
          href="/subscribers"
          className="text-xs font-medium text-[#1677ff] hover:underline"
        >
          View all
        </Link>
      </div>

      <div className="divide-y divide-slate-100 flex-1">
        {renewals.slice(0, 5).map((sub) => {
          const customer = customerMap.get(sub.customerId);
          const plan = planMap.get(sub.planId);
          const amount = getSubscriptionRenewalAmount(sub, plan);
          return (
            <div
              key={sub.id}
              className="py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <CustomerAvatar customer={customer} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {customer?.name ?? "Customer"}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {plan?.name} • {formatDate(sub.nextBillingDate)}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(amount)}
                </p>
                <StatusBadge status={sub.status} />
              </div>
            </div>
          );
        })}
        {renewals.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            No upcoming renewals scheduled.
          </p>
        ) : null}
      </div>
    </div>
  );
}
