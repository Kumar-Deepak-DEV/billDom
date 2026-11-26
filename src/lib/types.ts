export type BillingInterval = "monthly" | "yearly" | "one_time";

export type CustomerSegment = "enterprise" | "subscriber" | "partner";

export type SubscriptionStatus = "active" | "paused" | "cancelled" | "past_due";

export type InvoiceStatus = "draft" | "pending" | "paid" | "overdue";

export type PaymentStatus = "succeeded" | "pending" | "failed";

export type PaymentMethodKind =
  | "mastercard"
  | "visa"
  | "amex"
  | "apple_pay"
  | "bank_transfer"
  | "ach"
  | "manual";

export interface BillingAddress {
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface PaymentMethodSummary {
  kind: PaymentMethodKind;
  label: string;
  /** Non-sensitive masked display suffix only (e.g. "8482"), never a full card or bank number. */
  last4?: string;
}

export interface Customer {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  segment: CustomerSegment;
  address: BillingAddress;
  avatarColor: string;
  avatarInitials: string;
  defaultPaymentMethod: PaymentMethodSummary;
  createdAt: string;
  notes?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
  createdAt: string;
}

export interface PricingPlan {
  id: string;
  productId: string;
  name: string;
  tierLabel: string;
  description: string;
  amount: number;
  currency: "USD";
  interval: BillingInterval;
  enabled: boolean;
  features: string[];
  createdAt: string;
}

export interface SubscriptionHistoryEntry {
  id: string;
  date: string;
  type:
    | "created"
    | "upgraded"
    | "downgraded"
    | "paused"
    | "resumed"
    | "cancelled"
    | "renewed"
    | "past_due";
  description: string;
  amount?: number;
}

export interface Subscription {
  id: string;
  customerId: string;
  productId: string;
  planId: string;
  addonCount: number;
  status: SubscriptionStatus;
  startDate: string;
  nextInvoiceDate: string;
  nextBillingDate: string;
  paymentMethod: PaymentMethodSummary;
  currency: "USD";
  history: SubscriptionHistoryEntry[];
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  productId?: string;
  planId?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  subscriptionId?: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  lineItems: InvoiceLineItem[];
  discountType: "percent" | "fixed";
  discountValue: number;
  taxRate: number;
  notes?: string;
  currency: "USD";
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  customerId: string;
  amount: number;
  date: string;
  method: PaymentMethodSummary;
  status: PaymentStatus;
  reference: string;
  note?: string;
}

export interface BusinessSettings {
  companyName: string;
  companyEmail: string;
  companyAddress: string;
  defaultTaxRate: number;
  currency: "USD";
  invoicePrefix: string;
  ownerName: string;
  ownerRole: string;
}

export interface BillingDatabase {
  customers: Customer[];
  products: Product[];
  plans: PricingPlan[];
  subscriptions: Subscription[];
  invoices: Invoice[];
  payments: PaymentRecord[];
  settings: BusinessSettings;
}
