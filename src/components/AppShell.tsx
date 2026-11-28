"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import React, { Suspense, useState } from "react";
import { useBilling } from "./BillingProvider";
import {
  BillingIcon,
  ChevronDownIcon,
  CustomersIcon,
  DashboardIcon,
  PricingIcon,
  ReceivedLogo,
  ReportsIcon,
  SettingsIcon,
} from "./Icons";

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { db } = useBilling();

  const [customersOpen, setCustomersOpen] = useState(true);
  const [billingOpen, setBillingOpen] = useState(true);

  const segmentParam = searchParams.get("segment");
  const isCustomersSection =
    pathname.startsWith("/customers") || pathname.startsWith("/subscribers");
  const isBillingSection =
    pathname.startsWith("/invoices") || pathname.startsWith("/payments");

  const overdueCount = db.invoices.filter((i) => i.status === "overdue").length;
  const pastDueCount = db.subscriptions.filter((s) => s.status === "past_due").length;
  const attentionCount = overdueCount + pastDueCount;

  return (
    <div className="flex flex-col h-full bg-[#111214] text-zinc-400 select-none">
      {/* Brand */}
      <div className="px-6 pt-6 pb-7 flex items-center justify-between">
        <Link
          href="/"
          onClick={onNavigate}
          className="inline-flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity"
        >
          <ReceivedLogo className="w-6 h-6 text-white" />
          <span className="text-[20px] font-bold tracking-tight">received</span>
        </Link>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto text-[13.5px]">
        <Link
          href="/"
          onClick={onNavigate}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
            pathname === "/"
              ? "bg-white/[0.08] text-white font-medium"
              : "hover:bg-white/[0.05] hover:text-zinc-200"
          }`}
        >
          <DashboardIcon className="w-[18px] h-[18px] shrink-0" />
          <span>Dashboard</span>
        </Link>

        {/* Customers Group */}
        <div>
          <button
            type="button"
            onClick={() => setCustomersOpen((prev) => !prev)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors ${
              isCustomersSection
                ? "bg-gradient-to-r from-[#1677ff]/25 via-[#1677ff]/10 to-transparent text-white font-medium relative before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[3px] before:rounded-r before:bg-[#1677ff]"
                : "hover:bg-white/[0.05] hover:text-zinc-200"
            }`}
          >
            <span className="flex items-center gap-3">
              <CustomersIcon
                className={`w-[18px] h-[18px] shrink-0 ${
                  isCustomersSection ? "text-[#3b82f6]" : ""
                }`}
              />
              <span>Customers</span>
            </span>
            <ChevronDownIcon
              className={`w-3.5 h-3.5 transition-transform ${
                customersOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {customersOpen ? (
            <div className="mt-1 ml-7 pl-2 space-y-0.5">
              <Link
                href="/customers"
                onClick={onNavigate}
                className={`block px-3 py-2 rounded-lg text-[13px] transition-colors ${
                  pathname === "/customers" && !segmentParam
                    ? "text-white font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                All Customers
              </Link>
              <Link
                href="/customers?segment=enterprise"
                onClick={onNavigate}
                className={`block px-3 py-2 rounded-lg text-[13px] transition-colors ${
                  pathname === "/customers" && segmentParam === "enterprise"
                    ? "text-white font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Enterprises
              </Link>
              <Link
                href="/subscribers"
                onClick={onNavigate}
                className={`block px-3 py-2 rounded-lg text-[13px] transition-colors ${
                  pathname.startsWith("/subscribers")
                    ? "text-white font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Subscribers
              </Link>
              <Link
                href="/customers?segment=partner"
                onClick={onNavigate}
                className={`block px-3 py-2 rounded-lg text-[13px] transition-colors ${
                  pathname === "/customers" && segmentParam === "partner"
                    ? "text-white font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Partners
              </Link>
            </div>
          ) : null}
        </div>

        {/* Billing Group */}
        <div>
          <button
            type="button"
            onClick={() => setBillingOpen((prev) => !prev)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors ${
              isBillingSection
                ? "bg-white/[0.08] text-white font-medium"
                : "hover:bg-white/[0.05] hover:text-zinc-200"
            }`}
          >
            <span className="flex items-center gap-3">
              <BillingIcon className="w-[18px] h-[18px] shrink-0" />
              <span>Billing</span>
            </span>
            <ChevronDownIcon
              className={`w-3.5 h-3.5 transition-transform ${
                billingOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {billingOpen ? (
            <div className="mt-1 ml-7 pl-2 space-y-0.5">
              <Link
                href="/invoices"
                onClick={onNavigate}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-colors ${
                  pathname.startsWith("/invoices")
                    ? "text-white font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <span>Invoices</span>
                {overdueCount > 0 ? (
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-red-500/20 text-red-400">
                    {overdueCount}
                  </span>
                ) : null}
              </Link>
              <Link
                href="/payments"
                onClick={onNavigate}
                className={`block px-3 py-2 rounded-lg text-[13px] transition-colors ${
                  pathname.startsWith("/payments")
                    ? "text-white font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Payments
              </Link>
            </div>
          ) : null}
        </div>

        <Link
          href="/pricing"
          onClick={onNavigate}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
            pathname.startsWith("/pricing")
              ? "bg-white/[0.08] text-white font-medium"
              : "hover:bg-white/[0.05] hover:text-zinc-200"
          }`}
        >
          <PricingIcon className="w-[18px] h-[18px] shrink-0" />
          <span>Pricing</span>
        </Link>

        <Link
          href="/reports"
          onClick={onNavigate}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
            pathname.startsWith("/reports")
              ? "bg-white/[0.08] text-white font-medium"
              : "hover:bg-white/[0.05] hover:text-zinc-200"
          }`}
        >
          <ReportsIcon className="w-[18px] h-[18px] shrink-0" />
          <span>Reports</span>
        </Link>

        {attentionCount > 0 ? (
          <Link
            href="/invoices?status=overdue"
            onClick={onNavigate}
            className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-white/[0.05] hover:text-zinc-200 transition-colors"
          >
            <span className="flex items-center gap-3">
              <span className="relative flex h-2.5 w-2.5 ml-1 mr-0.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
              </span>
              <span>Alerts</span>
            </span>
            <span className="text-[11px] font-medium text-red-400">
              {attentionCount} due
            </span>
          </Link>
        ) : null}
      </nav>

      {/* Bottom Profile & Settings */}
      <div className="px-3 pb-5 pt-4 border-t border-white/[0.08] space-y-1 text-[13.5px]">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <span className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
            {db.settings.ownerName
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-zinc-100 truncate">
              {db.settings.ownerName}
            </p>
            <p className="text-[11px] text-zinc-500 truncate">
              {db.settings.ownerRole}
            </p>
          </div>
        </div>

        <Link
          href="/settings"
          onClick={onNavigate}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
            pathname.startsWith("/settings")
              ? "bg-white/[0.08] text-white font-medium"
              : "hover:bg-white/[0.05] hover:text-zinc-200"
          }`}
        >
          <SettingsIcon className="w-[18px] h-[18px] shrink-0" />
          <span>Settings</span>
        </Link>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-white text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[236px] shrink-0 sticky top-0 h-screen">
        <Suspense fallback={<div className="h-full bg-[#111214]" />}>
          <SidebarNav />
        </Suspense>
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#111214] text-white sticky top-0 z-40">
          <Link href="/" className="inline-flex items-center gap-2">
            <ReceivedLogo className="w-5 h-5" />
            <span className="font-bold tracking-tight text-lg">received</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-medium"
          >
            {mobileOpen ? "Close" : "Menu"}
          </button>
        </header>

        {mobileOpen ? (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="w-[250px] h-full shadow-2xl">
              <Suspense fallback={<div className="h-full bg-[#111214]" />}>
                <SidebarNav onNavigate={() => setMobileOpen(false)} />
              </Suspense>
            </div>
            <div
              className="flex-1 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        ) : null}

        <main className="flex-1 px-5 sm:px-8 lg:px-10 py-7 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
