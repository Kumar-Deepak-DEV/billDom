"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from "react";
import {
  addDaysToDate,
  addIntervalToDate,
  calculateInvoiceTotals,
  generateNextInvoiceNumber,
  roundCents,
  todayIso,
} from "@/lib/calculations";
import { createSeedDatabase } from "@/lib/seedData";
import type {
  BillingDatabase,
  BusinessSettings,
  Customer,
  Invoice,
  InvoiceStatus,
  PaymentMethodSummary,
  PaymentRecord,
  PaymentStatus,
  PricingPlan,
  Product,
  Subscription,
} from "@/lib/types";

const STORAGE_KEY = "received_billing_db_v1";

function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;
}

function getInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return "?";
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const AVATAR_PALETTE = [
  "#10b981",
  "#2563eb",
  "#6366f1",
  "#8b5cf6",
  "#e11d48",
  "#eab308",
  "#0284c7",
  "#f97316",
];

interface BillingContextValue {
  db: BillingDatabase;
  hydrated: boolean;
  // Customers
  createCustomer: (
    input: Omit<Customer, "id" | "createdAt" | "avatarColor" | "avatarInitials">
  ) => Customer;
  updateCustomer: (id: string, patch: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  // Products & Plans
  createProduct: (input: Omit<Product, "id" | "createdAt">) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  toggleProduct: (id: string) => void;
  createPlan: (input: Omit<PricingPlan, "id" | "createdAt">) => PricingPlan;
  updatePlan: (id: string, patch: Partial<PricingPlan>) => void;
  togglePlan: (id: string) => void;
  // Subscriptions
  createSubscription: (input: {
    customerId: string;
    planId: string;
    startDate: string;
    addonCount?: number;
    paymentMethod?: PaymentMethodSummary;
    generateInitialInvoice?: boolean;
  }) => Subscription | null;
  changeSubscriptionPlan: (subscriptionId: string, newPlanId: string) => void;
  pauseSubscription: (subscriptionId: string) => void;
  resumeSubscription: (subscriptionId: string) => void;
  cancelSubscription: (subscriptionId: string) => void;
  simulateRenewal: (
    subscriptionId: string,
    outcome: "succeed" | "fail"
  ) => Invoice | null;
  // Invoices
  createInvoice: (
    input: Omit<Invoice, "id" | "invoiceNumber"> & { invoiceNumber?: string }
  ) => Invoice;
  updateInvoice: (id: string, patch: Partial<Invoice>) => void;
  updateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  deleteInvoice: (id: string) => void;
  // Payments
  recordPayment: (input: {
    invoiceId: string;
    amount: number;
    date: string;
    method: PaymentMethodSummary;
    status: PaymentStatus;
    note?: string;
  }) => PaymentRecord | null;
  updatePaymentStatus: (paymentId: string, status: PaymentStatus) => void;
  // Settings
  updateSettings: (patch: Partial<BusinessSettings>) => void;
  resetDemoData: () => void;
}

const BillingContext = createContext<BillingContextValue | null>(null);

const SERVER_SEED: BillingDatabase = createSeedDatabase();
let clientSnapshot: BillingDatabase | null = null;
const storeListeners = new Set<() => void>();

function readClientSnapshot(): BillingDatabase {
  if (clientSnapshot) return clientSnapshot;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BillingDatabase;
      if (parsed && Array.isArray(parsed.customers) && Array.isArray(parsed.plans)) {
        clientSnapshot = parsed;
        return clientSnapshot;
      }
    }
  } catch {
    // Fall back to seed snapshot when storage is unavailable
  }
  clientSnapshot = SERVER_SEED;
  return clientSnapshot;
}

function subscribeStore(listener: () => void): () => void {
  storeListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      clientSnapshot = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    storeListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getServerSnapshot(): BillingDatabase {
  return SERVER_SEED;
}

function commitDb(updater: (prev: BillingDatabase) => BillingDatabase) {
  const prev = readClientSnapshot();
  const next = updater(prev);
  clientSnapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors in restricted environments
  }
  for (const listener of storeListeners) {
    listener();
  }
}

function reconcileInvoiceAndSub(
  db: BillingDatabase,
  invoiceId: string
): BillingDatabase {
  const invoice = db.invoices.find((i) => i.id === invoiceId);
  if (!invoice) return db;

  const totalPaid = roundCents(
    db.payments
      .filter((p) => p.invoiceId === invoiceId && p.status === "succeeded")
      .reduce((sum, p) => sum + p.amount, 0)
  );
  const { total } = calculateInvoiceTotals(invoice);

  let nextInvoiceStatus: InvoiceStatus = invoice.status;
  if (totalPaid >= total && total > 0) {
    nextInvoiceStatus = "paid";
  } else if (invoice.status === "paid" && totalPaid < total) {
    nextInvoiceStatus = invoice.dueDate < todayIso() ? "overdue" : "pending";
  }

  const invoices = db.invoices.map((i) =>
    i.id === invoiceId ? { ...i, status: nextInvoiceStatus } : i
  );

  let subscriptions = db.subscriptions;
  if (nextInvoiceStatus === "paid" && invoice.subscriptionId) {
    subscriptions = db.subscriptions.map((sub) => {
      if (sub.id !== invoice.subscriptionId || sub.status !== "past_due") {
        return sub;
      }
      return {
        ...sub,
        status: "active",
        history: [
          ...sub.history,
          {
            id: uid("sh"),
            date: todayIso(),
            type: "renewed",
            description: `Past due invoice ${invoice.invoiceNumber} settled; subscription active`,
            amount: total,
          },
        ],
      };
    });
  }

  return { ...db, invoices, subscriptions };
}

export function BillingProvider({ children }: { children: React.ReactNode }) {
  const db = useSyncExternalStore(
    subscribeStore,
    readClientSnapshot,
    getServerSnapshot
  );
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const createCustomer = useCallback(
    (
      input: Omit<Customer, "id" | "createdAt" | "avatarColor" | "avatarInitials">
    ): Customer => {
      const created: Customer = {
        ...input,
        id: uid("cust"),
        createdAt: todayIso(),
        avatarColor: AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)],
        avatarInitials: getInitials(input.name),
      };
      commitDb((prev) => ({
        ...prev,
        customers: [created, ...prev.customers],
      }));
      return created;
    },
    []
  );

  const updateCustomer = useCallback((id: string, patch: Partial<Customer>) => {
    commitDb((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => {
        if (c.id !== id) return c;
        const nextName = patch.name ?? c.name;
        return {
          ...c,
          ...patch,
          avatarInitials: getInitials(nextName),
        };
      }),
    }));
  }, []);

  const deleteCustomer = useCallback((id: string) => {
    commitDb((prev) => ({
      ...prev,
      customers: prev.customers.filter((c) => c.id !== id),
      subscriptions: prev.subscriptions.filter((s) => s.customerId !== id),
      invoices: prev.invoices.filter((i) => i.customerId !== id),
      payments: prev.payments.filter((p) => p.customerId !== id),
    }));
  }, []);

  const createProduct = useCallback((input: Omit<Product, "id" | "createdAt">): Product => {
    const product: Product = {
      ...input,
      id: uid("prod"),
      createdAt: todayIso(),
    };
    commitDb((prev) => ({ ...prev, products: [product, ...prev.products] }));
    return product;
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    commitDb((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const toggleProduct = useCallback((id: string) => {
    commitDb((prev) => {
      const target = prev.products.find((p) => p.id === id);
      if (!target) return prev;
      const nextEnabled = !target.enabled;
      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id === id ? { ...p, enabled: nextEnabled } : p
        ),
        plans: nextEnabled
          ? prev.plans
          : prev.plans.map((pl) =>
              pl.productId === id ? { ...pl, enabled: false } : pl
            ),
      };
    });
  }, []);

  const createPlan = useCallback(
    (input: Omit<PricingPlan, "id" | "createdAt">): PricingPlan => {
      const plan: PricingPlan = {
        ...input,
        id: uid("plan"),
        createdAt: todayIso(),
      };
      commitDb((prev) => ({ ...prev, plans: [plan, ...prev.plans] }));
      return plan;
    },
    []
  );

  const updatePlan = useCallback((id: string, patch: Partial<PricingPlan>) => {
    commitDb((prev) => ({
      ...prev,
      plans: prev.plans.map((pl) => (pl.id === id ? { ...pl, ...patch } : pl)),
    }));
  }, []);

  const togglePlan = useCallback((id: string) => {
    commitDb((prev) => ({
      ...prev,
      plans: prev.plans.map((pl) =>
        pl.id === id ? { ...pl, enabled: !pl.enabled } : pl
      ),
    }));
  }, []);

  const createSubscription = useCallback(
    (input: {
      customerId: string;
      planId: string;
      startDate: string;
      addonCount?: number;
      paymentMethod?: PaymentMethodSummary;
      generateInitialInvoice?: boolean;
    }): Subscription | null => {
      let createdSub: Subscription | null = null;
      commitDb((prev) => {
        const customer = prev.customers.find((c) => c.id === input.customerId);
        const plan = prev.plans.find((p) => p.id === input.planId);
        const product = plan
          ? prev.products.find((pr) => pr.id === plan.productId)
          : undefined;
        if (!customer || !plan || !product) return prev;

        const nextBillingDate = addIntervalToDate(input.startDate, plan.interval);
        const nextInvoiceDate = addDaysToDate(nextBillingDate, -5);
        const method = input.paymentMethod ?? customer.defaultPaymentMethod;

        const sub: Subscription = {
          id: uid("sub"),
          customerId: customer.id,
          productId: product.id,
          planId: plan.id,
          addonCount: input.addonCount ?? 0,
          status: "active",
          startDate: input.startDate,
          nextInvoiceDate,
          nextBillingDate,
          paymentMethod: method,
          currency: "USD",
          history: [
            {
              id: uid("sh"),
              date: input.startDate,
              type: "created",
              description: `Assigned ${product.name} — ${plan.name} (${plan.tierLabel})`,
              amount: plan.amount,
            },
          ],
        };
        createdSub = sub;

        let nextInvoices = prev.invoices;
        if (input.generateInitialInvoice) {
          const inv: Invoice = {
            id: uid("inv"),
            invoiceNumber: generateNextInvoiceNumber(
              prev.invoices,
              prev.settings.invoicePrefix
            ),
            customerId: customer.id,
            subscriptionId: sub.id,
            issueDate: input.startDate,
            dueDate: addDaysToDate(input.startDate, 14),
            status: "pending",
            lineItems: [
              {
                id: uid("li"),
                description: `${product.name} — ${plan.name} (${plan.tierLabel})`,
                quantity: 1,
                unitPrice: plan.amount,
                productId: product.id,
                planId: plan.id,
              },
            ],
            discountType: "fixed",
            discountValue: 0,
            taxRate: prev.settings.defaultTaxRate,
            currency: "USD",
          };
          nextInvoices = [inv, ...prev.invoices];
        }

        return {
          ...prev,
          subscriptions: [sub, ...prev.subscriptions],
          invoices: nextInvoices,
        };
      });
      return createdSub;
    },
    []
  );

  const changeSubscriptionPlan = useCallback(
    (subscriptionId: string, newPlanId: string) => {
      commitDb((prev) => {
        const sub = prev.subscriptions.find((s) => s.id === subscriptionId);
        const newPlan = prev.plans.find((p) => p.id === newPlanId);
        if (!sub || !newPlan || sub.planId === newPlanId) return prev;
        const oldPlan = prev.plans.find((p) => p.id === sub.planId);
        const isUpgrade = (oldPlan?.amount ?? 0) <= newPlan.amount;
        const nextBillingDate = addIntervalToDate(todayIso(), newPlan.interval);

        return {
          ...prev,
          subscriptions: prev.subscriptions.map((s) =>
            s.id === subscriptionId
              ? {
                  ...s,
                  planId: newPlan.id,
                  productId: newPlan.productId,
                  nextBillingDate,
                  nextInvoiceDate: addDaysToDate(nextBillingDate, -5),
                  history: [
                    ...s.history,
                    {
                      id: uid("sh"),
                      date: todayIso(),
                      type: isUpgrade ? "upgraded" : "downgraded",
                      description: `${isUpgrade ? "Upgraded" : "Downgraded"} from ${oldPlan?.name ?? "Previous"} to ${newPlan.name}`,
                      amount: newPlan.amount,
                    },
                  ],
                }
              : s
          ),
        };
      });
    },
    []
  );

  const pauseSubscription = useCallback((subscriptionId: string) => {
    commitDb((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.id === subscriptionId
          ? {
              ...s,
              status: "paused",
              history: [
                ...s.history,
                {
                  id: uid("sh"),
                  date: todayIso(),
                  type: "paused",
                  description: "Subscription paused by billing admin",
                },
              ],
            }
          : s
      ),
    }));
  }, []);

  const resumeSubscription = useCallback((subscriptionId: string) => {
    commitDb((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) => {
        if (s.id !== subscriptionId) return s;
        const plan = prev.plans.find((p) => p.id === s.planId);
        const nextBilling = addIntervalToDate(
          todayIso(),
          plan?.interval ?? "monthly"
        );
        return {
          ...s,
          status: "active",
          nextBillingDate: nextBilling,
          nextInvoiceDate: addDaysToDate(nextBilling, -5),
          history: [
            ...s.history,
            {
              id: uid("sh"),
              date: todayIso(),
              type: "resumed",
              description: "Subscription resumed and billing cycle reset",
            },
          ],
        };
      }),
    }));
  }, []);

  const cancelSubscription = useCallback((subscriptionId: string) => {
    commitDb((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.id === subscriptionId
          ? {
              ...s,
              status: "cancelled",
              history: [
                ...s.history,
                {
                  id: uid("sh"),
                  date: todayIso(),
                  type: "cancelled",
                  description: "Subscription cancelled",
                },
              ],
            }
          : s
      ),
    }));
  }, []);

  const simulateRenewal = useCallback(
    (subscriptionId: string, outcome: "succeed" | "fail"): Invoice | null => {
      let generated: Invoice | null = null;
      commitDb((prev) => {
        const sub = prev.subscriptions.find((s) => s.id === subscriptionId);
        if (!sub || sub.status === "cancelled" || sub.status === "paused") return prev;
        const plan = prev.plans.find((p) => p.id === sub.planId);
        const product = prev.products.find((pr) => pr.id === sub.productId);
        if (!plan || !product) return prev;

        const issueDate = todayIso();
        const inv: Invoice = {
          id: uid("inv"),
          invoiceNumber: generateNextInvoiceNumber(
            prev.invoices,
            prev.settings.invoicePrefix
          ),
          customerId: sub.customerId,
          subscriptionId: sub.id,
          issueDate,
          dueDate: outcome === "succeed" ? issueDate : addDaysToDate(issueDate, -1),
          status: outcome === "succeed" ? "paid" : "overdue",
          lineItems: [
            {
              id: uid("li"),
              description: `${product.name} — ${plan.name} Renewal`,
              quantity: 1,
              unitPrice: plan.amount,
              productId: product.id,
              planId: plan.id,
            },
          ],
          discountType: "fixed",
          discountValue: 0,
          taxRate: prev.settings.defaultTaxRate,
          notes:
            outcome === "succeed"
              ? "Simulated automatic renewal completed."
              : "Simulated automatic renewal failed.",
          currency: "USD",
        };
        generated = inv;

        const { total } = calculateInvoiceTotals(inv);
        const payment: PaymentRecord = {
          id: uid("pay"),
          invoiceId: inv.id,
          customerId: sub.customerId,
          amount: total,
          date: issueDate,
          method: sub.paymentMethod,
          status: outcome === "succeed" ? "succeeded" : "failed",
          reference: `SIM-${Math.floor(100000 + Math.random() * 900000)}`,
          note:
            outcome === "succeed"
              ? "Simulated cycle renewal charge"
              : "Simulated renewal decline",
        };

        const nextBillingDate =
          outcome === "succeed"
            ? addIntervalToDate(sub.nextBillingDate, plan.interval)
            : sub.nextBillingDate;

        return {
          ...prev,
          invoices: [inv, ...prev.invoices],
          payments: [payment, ...prev.payments],
          subscriptions: prev.subscriptions.map((s) =>
            s.id === sub.id
              ? {
                  ...s,
                  status: outcome === "succeed" ? "active" : "past_due",
                  nextBillingDate,
                  nextInvoiceDate: addDaysToDate(nextBillingDate, -5),
                  history: [
                    ...s.history,
                    {
                      id: uid("sh"),
                      date: issueDate,
                      type: outcome === "succeed" ? "renewed" : "past_due",
                      description:
                        outcome === "succeed"
                          ? `Renewed ${plan.name} (${inv.invoiceNumber})`
                          : `Renewal failed for ${plan.name} (${inv.invoiceNumber})`,
                      amount: total,
                    },
                  ],
                }
              : s
          ),
        };
      });
      return generated;
    },
    []
  );

  const createInvoice = useCallback(
    (
      input: Omit<Invoice, "id" | "invoiceNumber"> & { invoiceNumber?: string }
    ): Invoice => {
      let createdInv!: Invoice;
      commitDb((prev) => {
        const inv: Invoice = {
          ...input,
          id: uid("inv"),
          invoiceNumber:
            input.invoiceNumber?.trim() ||
            generateNextInvoiceNumber(prev.invoices, prev.settings.invoicePrefix),
        };
        createdInv = inv;
        return {
          ...prev,
          invoices: [inv, ...prev.invoices],
        };
      });
      return createdInv;
    },
    []
  );

  const updateInvoice = useCallback((id: string, patch: Partial<Invoice>) => {
    commitDb((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) => (inv.id === id ? { ...inv, ...patch } : inv)),
    }));
  }, []);

  const updateInvoiceStatus = useCallback((id: string, status: InvoiceStatus) => {
    commitDb((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) => (inv.id === id ? { ...inv, status } : inv)),
    }));
  }, []);

  const deleteInvoice = useCallback((id: string) => {
    commitDb((prev) => ({
      ...prev,
      invoices: prev.invoices.filter((inv) => inv.id !== id),
      payments: prev.payments.filter((p) => p.invoiceId !== id),
    }));
  }, []);

  const recordPayment = useCallback(
    (input: {
      invoiceId: string;
      amount: number;
      date: string;
      method: PaymentMethodSummary;
      status: PaymentStatus;
      note?: string;
    }): PaymentRecord | null => {
      let created: PaymentRecord | null = null;
      commitDb((prev) => {
        const inv = prev.invoices.find((i) => i.id === input.invoiceId);
        if (!inv) return prev;
        const payment: PaymentRecord = {
          id: uid("pay"),
          invoiceId: inv.id,
          customerId: inv.customerId,
          amount: roundCents(input.amount),
          date: input.date,
          method: input.method,
          status: input.status,
          reference: `PAY-${Math.floor(100000 + Math.random() * 900000)}`,
          note: input.note,
        };
        created = payment;
        const updatedDb: BillingDatabase = {
          ...prev,
          payments: [payment, ...prev.payments],
        };
        return reconcileInvoiceAndSub(updatedDb, inv.id);
      });
      return created;
    },
    []
  );

  const updatePaymentStatus = useCallback((paymentId: string, status: PaymentStatus) => {
    commitDb((prev) => {
      const target = prev.payments.find((p) => p.id === paymentId);
      if (!target) return prev;
      const updatedDb: BillingDatabase = {
        ...prev,
        payments: prev.payments.map((p) =>
          p.id === paymentId ? { ...p, status } : p
        ),
      };
      return reconcileInvoiceAndSub(updatedDb, target.invoiceId);
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<BusinessSettings>) => {
    commitDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedDatabase();
    commitDb(() => fresh);
  }, []);

  return (
    <BillingContext.Provider
      value={{
        db,
        hydrated,
        createCustomer,
        updateCustomer,
        deleteCustomer,
        createProduct,
        updateProduct,
        toggleProduct,
        createPlan,
        updatePlan,
        togglePlan,
        createSubscription,
        changeSubscriptionPlan,
        pauseSubscription,
        resumeSubscription,
        cancelSubscription,
        simulateRenewal,
        createInvoice,
        updateInvoice,
        updateInvoiceStatus,
        deleteInvoice,
        recordPayment,
        updatePaymentStatus,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </BillingContext.Provider>
  );
}

export function useBilling() {
  const ctx = useContext(BillingContext);
  if (!ctx) {
    throw new Error("useBilling must be used within a BillingProvider");
  }
  return ctx;
}
