"use client";

import React, { useState } from "react";
import { useBilling } from "@/components/BillingProvider";

export default function SettingsPage() {
  const { db, updateSettings, resetDemoData } = useBilling();

  const [companyName, setCompanyName] = useState(db.settings.companyName);
  const [companyEmail, setCompanyEmail] = useState(db.settings.companyEmail);
  const [companyAddress, setCompanyAddress] = useState(db.settings.companyAddress);
  const [defaultTaxRate, setDefaultTaxRate] = useState(
    String(db.settings.defaultTaxRate)
  );
  const [invoicePrefix, setInvoicePrefix] = useState(db.settings.invoicePrefix);
  const [ownerName, setOwnerName] = useState(db.settings.ownerName);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      companyName: companyName.trim() || "Received Billing Inc.",
      companyEmail: companyEmail.trim() || "billing@received.io",
      companyAddress: companyAddress.trim(),
      defaultTaxRate: Math.max(0, Number.parseFloat(defaultTaxRate) || 0),
      invoicePrefix: invoicePrefix.trim().toUpperCase() || "INV",
      ownerName: ownerName.trim() || "Jason Norman",
    });
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
          Workspace Settings
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Configure your organization details used on PDF invoices and billing defaults.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Company Name
            </label>
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Billing Contact Email
            </label>
            <input
              type="email"
              value={companyEmail}
              onChange={(e) => setCompanyEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Company Billing Address (shown on PDF invoices)
          </label>
          <input
            value={companyAddress}
            onChange={(e) => setCompanyAddress(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Default Tax Rate (%)
            </label>
            <input
              type="number"
              min={0}
              step="0.1"
              value={defaultTaxRate}
              onChange={(e) => setDefaultTaxRate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Invoice Prefix
            </label>
            <input
              value={invoicePrefix}
              onChange={(e) => setInvoicePrefix(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Workspace Admin Name
            </label>
            <input
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
          {savedBanner ? (
            <span className="text-xs font-medium text-emerald-600">
              Settings saved to workspace.
            </span>
          ) : (
            <span className="text-xs text-slate-400">
              Changes persist automatically in your browser.
            </span>
          )}
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white font-medium"
          >
            Save Settings
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Reset Sample Billing Data
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Restore the initial customers, subscriptions, invoices, and simulated payment records.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetDemoData();
            setSavedBanner(true);
            window.setTimeout(() => setSavedBanner(false), 2500);
          }}
          className="px-4 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 shrink-0"
        >
          Reset Demo Data
        </button>
      </div>
    </div>
  );
}
