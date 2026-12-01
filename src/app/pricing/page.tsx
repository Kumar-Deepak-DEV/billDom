"use client";

import React, { useMemo, useState } from "react";
import { useBilling } from "@/components/BillingProvider";
import { PlusIcon, SearchIcon } from "@/components/Icons";
import { PlanFormModal } from "@/components/pricing/PlanFormModal";
import { ProductFormModal } from "@/components/pricing/ProductFormModal";
import { ProductSectionCard } from "@/components/pricing/ProductSectionCard";
import type { BillingInterval, PricingPlan, Product } from "@/lib/types";

export default function PricingPage() {
  const {
    db,
    createProduct,
    updateProduct,
    toggleProduct,
    createPlan,
    updatePlan,
    togglePlan,
  } = useBilling();

  const [search, setSearch] = useState("");
  const [intervalFilter, setIntervalFilter] = useState<BillingInterval | "all">("all");

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
  const [defaultProductId, setDefaultProductId] = useState("");

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.products.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [db.products, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            Products & Pricing Plans
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Define products, configure monthly, yearly, or one-time prices, and enable or disable offerings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1677ff]/20 focus:border-[#1677ff]"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setProductModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            New Product
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingPlan(null);
              setDefaultProductId(db.products[0]?.id ?? "");
              setPlanModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white text-sm font-medium shadow-xs"
          >
            <span>Add Pricing Plan</span>
            <PlusIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: "All Billing Intervals" },
            { key: "monthly", label: "Monthly" },
            { key: "yearly", label: "Yearly" },
            { key: "one_time", label: "One-time" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setIntervalFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              intervalFilter === tab.key
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        {filteredProducts.map((product) => {
          const productPlans = db.plans.filter(
            (pl) =>
              pl.productId === product.id &&
              (intervalFilter === "all" || pl.interval === intervalFilter)
          );
          return (
            <ProductSectionCard
              key={product.id}
              product={product}
              plans={productPlans}
              subscriptions={db.subscriptions}
              onEditProduct={(p) => {
                setEditingProduct(p);
                setProductModalOpen(true);
              }}
              onToggleProduct={toggleProduct}
              onAddPlan={(productId) => {
                setEditingPlan(null);
                setDefaultProductId(productId);
                setPlanModalOpen(true);
              }}
              onEditPlan={(plan) => {
                setEditingPlan(plan);
                setDefaultProductId(plan.productId);
                setPlanModalOpen(true);
              }}
              onTogglePlan={togglePlan}
            />
          );
        })}
      </div>

      {productModalOpen ? (
        <ProductFormModal
          open={productModalOpen}
          onClose={() => setProductModalOpen(false)}
          editingProduct={editingProduct}
          onSave={(payload) => {
            if (editingProduct) {
              updateProduct(editingProduct.id, payload);
            } else {
              createProduct({ ...payload, enabled: true });
            }
          }}
        />
      ) : null}

      {planModalOpen ? (
        <PlanFormModal
          open={planModalOpen}
          onClose={() => setPlanModalOpen(false)}
          products={db.products}
          editingPlan={editingPlan}
          defaultProductId={defaultProductId}
          onSave={(payload) => {
            if (editingPlan) {
              updatePlan(editingPlan.id, payload);
            } else {
              createPlan({ ...payload, currency: "USD", enabled: true });
            }
          }}
        />
      ) : null}
    </div>
  );
}
