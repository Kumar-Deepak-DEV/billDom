import type {
  BillingDatabase,
  BillingInterval,
  Invoice,
  PaymentMethodSummary,
  PricingPlan,
  Subscription,
} from "./types";

export function formatCurrency(amount: number, compact = false): string {
  if (compact && Math.abs(amount) >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M`;
  }
  const hasCents = Math.round(amount * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(isoDate: string): string {
  if (!isoDate) return "—";
  const parsed = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addIntervalToDate(isoDate: string, interval: BillingInterval): string {
  const base = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(base.getTime())) return todayIso();
  if (interval === "yearly") {
    base.setFullYear(base.getFullYear() + 1);
  } else if (interval === "monthly") {
    base.setMonth(base.getMonth() + 1);
  } else {
    base.setDate(base.getDate() + 30);
  }
  return base.toISOString().slice(0, 10);
}

export function addDaysToDate(isoDate: string, days: number): string {
  const base = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(base.getTime())) return todayIso();
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

export function calculateInvoiceTotals(invoice: Pick<
  Invoice,
  "lineItems" | "discountType" | "discountValue" | "taxRate"
>) {
  const subtotal = invoice.lineItems.reduce(
    (sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.unitPrice),
    0
  );

  const rawDiscount =
    invoice.discountType === "percent"
      ? subtotal * (Math.max(0, Math.min(100, invoice.discountValue)) / 100)
      : Math.max(0, invoice.discountValue);

  const discountAmount = Math.min(subtotal, rawDiscount);
  const taxableBase = Math.max(0, subtotal - discountAmount);
  const taxAmount = taxableBase * (Math.max(0, invoice.taxRate) / 100);
  const total = taxableBase + taxAmount;

  return {
    subtotal: roundCents(subtotal),
    discountAmount: roundCents(discountAmount),
    taxableBase: roundCents(taxableBase),
    taxAmount: roundCents(taxAmount),
    total: roundCents(total),
  };
}

export function roundCents(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getPlanMonthlyValue(plan: PricingPlan | undefined): number {
  if (!plan) return 0;
  if (plan.interval === "monthly") return plan.amount;
  if (plan.interval === "yearly") return roundCents(plan.amount / 12);
  return 0;
}

export function getSubscriptionRenewalAmount(
  sub: Subscription,
  plan: PricingPlan | undefined
): number {
  if (!plan) return 0;
  return plan.amount;
}

export function isCardPaymentMethod(method: PaymentMethodSummary): boolean {
  return (
    method.kind === "mastercard" ||
    method.kind === "visa" ||
    method.kind === "amex" ||
    method.kind === "apple_pay"
  );
}

export function getIntervalLabel(interval: BillingInterval): string {
  switch (interval) {
    case "monthly":
      return "Monthly";
    case "yearly":
      return "Yearly";
    case "one_time":
      return "One-time";
  }
}

export function generateNextInvoiceNumber(
  invoices: Invoice[],
  prefix = "INV"
): string {
  const year = new Date().getFullYear();
  const maxSeq = invoices.reduce((max, inv) => {
    const match = inv.invoiceNumber.match(/(\d+)$/);
    if (!match) return max;
    return Math.max(max, Number.parseInt(match[1], 10));
  }, 1000);
  return `${prefix}-${year}-${String(maxSeq + 1).padStart(4, "0")}`;
}

export interface MonthlyRevenuePoint {
  monthKey: string;
  label: string;
  recurring: number;
  oneTime: number;
  total: number;
}

export function computeDashboardMetrics(db: BillingDatabase) {
  const planMap = new Map(db.plans.map((p) => [p.id, p]));
  const invoiceMap = new Map(db.invoices.map((inv) => [inv.id, inv]));

  const activeSubs = db.subscriptions.filter((s) => s.status === "active");
  const pastDueSubs = db.subscriptions.filter((s) => s.status === "past_due");
  const cancelledSubs = db.subscriptions.filter((s) => s.status === "cancelled");

  const mrr = roundCents(
    activeSubs.reduce((sum, sub) => {
      const plan = planMap.get(sub.planId);
      return sum + getPlanMonthlyValue(plan);
    }, 0)
  );
  const arr = roundCents(mrr * 12);

  const uniqueActiveCustomers = new Set(activeSubs.map((s) => s.customerId)).size;
  const avgArrPerSubscriber =
    uniqueActiveCustomers > 0 ? roundCents(arr / uniqueActiveCustomers) : 0;

  const succeededPayments = db.payments.filter((p) => p.status === "succeeded");
  const failedPayments = db.payments.filter((p) => p.status === "failed");
  const pendingPayments = db.payments.filter((p) => p.status === "pending");

  const recordedRevenue = roundCents(
    succeededPayments.reduce((sum, p) => sum + p.amount, 0)
  );
  const failedAmount = roundCents(
    failedPayments.reduce((sum, p) => sum + p.amount, 0)
  );

  const totalEver = db.subscriptions.length || 1;
  const churnRate = roundCents((cancelledSubs.length / totalEver) * 100);
  const renewalRate = roundCents(
    ((activeSubs.length + pastDueSubs.length) / totalEver) * 100
  );

  const pendingInvoices = db.invoices.filter((i) => i.status === "pending");
  const overdueInvoices = db.invoices.filter((i) => i.status === "overdue");
  const draftInvoices = db.invoices.filter((i) => i.status === "draft");

  const pendingInvoicesTotal = roundCents(
    pendingInvoices.reduce((sum, inv) => sum + calculateInvoiceTotals(inv).total, 0)
  );
  const overdueInvoicesTotal = roundCents(
    overdueInvoices.reduce((sum, inv) => sum + calculateInvoiceTotals(inv).total, 0)
  );

  const upcomingRenewals = db.subscriptions
    .filter((s) => s.status === "active" || s.status === "past_due")
    .slice()
    .sort((a, b) => a.nextBillingDate.localeCompare(b.nextBillingDate));

  // Build 6-month revenue trend from recorded succeeded payments
  const monthBuckets = new Map<string, MonthlyRevenuePoint>();
  const anchor = new Date();
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(anchor.getFullYear(), anchor.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    monthBuckets.set(key, {
      monthKey: key,
      label,
      recurring: 0,
      oneTime: 0,
      total: 0,
    });
  }

  for (const payment of succeededPayments) {
    const key = payment.date.slice(0, 7);
    const bucket = monthBuckets.get(key);
    if (!bucket) continue;
    const inv = invoiceMap.get(payment.invoiceId);
    if (inv?.subscriptionId) {
      bucket.recurring = roundCents(bucket.recurring + payment.amount);
    } else {
      bucket.oneTime = roundCents(bucket.oneTime + payment.amount);
    }
    bucket.total = roundCents(bucket.recurring + bucket.oneTime);
  }

  return {
    totalSubscribers: activeSubs.length,
    totalSubscriptionsCount: db.subscriptions.length,
    activeSubsCount: activeSubs.length,
    pastDueCount: pastDueSubs.length,
    mrr,
    arr,
    avgArrPerSubscriber,
    recordedRevenue,
    succeededCount: succeededPayments.length,
    failedAmount,
    failedCount: failedPayments.length,
    pendingPaymentsCount: pendingPayments.length,
    churnRate,
    renewalRate,
    pendingInvoices,
    overdueInvoices,
    draftInvoices,
    pendingInvoicesTotal,
    overdueInvoicesTotal,
    upcomingRenewals,
    monthlyTrends: Array.from(monthBuckets.values()),
  };
}
