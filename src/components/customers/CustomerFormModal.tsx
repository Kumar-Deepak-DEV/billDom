"use client";

import React, { useState } from "react";
import { Modal } from "@/components/UiPrimitives";
import type { Customer, CustomerSegment, PaymentMethodKind } from "@/lib/types";

const PAYMENT_KIND_LABELS: Record<PaymentMethodKind, string> = {
  mastercard: "Mastercard",
  visa: "Visa",
  amex: "Amex",
  apple_pay: "Apple Pay",
  bank_transfer: "Bank Transfer",
  ach: "ACH Transfer",
  manual: "Manual / Invoice",
};

interface CustomerFormModalProps {
  open: boolean;
  onClose: () => void;
  editingCustomer: Customer | null;
  defaultSegment: CustomerSegment;
  onSave: (
    payload: Omit<Customer, "id" | "createdAt" | "avatarColor" | "avatarInitials">
  ) => void;
}

export function CustomerFormModal({
  open,
  onClose,
  editingCustomer,
  defaultSegment,
  onSave,
}: CustomerFormModalProps) {
  const [name, setName] = useState(editingCustomer?.name ?? "");
  const [contactName, setContactName] = useState(editingCustomer?.contactName ?? "");
  const [email, setEmail] = useState(editingCustomer?.email ?? "");
  const [phone, setPhone] = useState(editingCustomer?.phone ?? "");
  const [segment, setSegment] = useState<CustomerSegment>(
    editingCustomer?.segment ?? defaultSegment
  );
  const [line1, setLine1] = useState(editingCustomer?.address.line1 ?? "");
  const [city, setCity] = useState(editingCustomer?.address.city ?? "");
  const [state, setState] = useState(editingCustomer?.address.state ?? "");
  const [postalCode, setPostalCode] = useState(
    editingCustomer?.address.postalCode ?? ""
  );
  const [country, setCountry] = useState(
    editingCustomer?.address.country ?? "United States"
  );
  const [paymentKind, setPaymentKind] = useState<PaymentMethodKind>(
    editingCustomer?.defaultPaymentMethod.kind ?? "visa"
  );
  const [paymentLast4, setPaymentLast4] = useState(
    editingCustomer?.defaultPaymentMethod.last4 ?? ""
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const cleanLast4 = paymentLast4.replace(/\D/g, "").slice(0, 4);
    onSave({
      name: name.trim(),
      contactName: contactName.trim() || name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      segment,
      address: {
        line1: line1.trim(),
        city: city.trim(),
        state: state.trim(),
        postalCode: postalCode.trim(),
        country: country.trim() || "United States",
      },
      defaultPaymentMethod: {
        kind: paymentKind,
        label: PAYMENT_KIND_LABELS[paymentKind],
        last4: cleanLast4 || undefined,
      },
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingCustomer ? "Update Customer Profile" : "Add New Customer"}
      subtitle="Store contact and billing address details. Never enter full card or bank account numbers."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Company / Customer Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Northwind Studio"
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Primary Contact Name
            </label>
            <input
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="e.g. Elena Rostova"
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Billing Email *
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="billing@company.com"
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Phone Number
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (415) 555-0142"
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Segment
            </label>
            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value as CustomerSegment)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              <option value="subscriber">Subscriber</option>
              <option value="enterprise">Enterprise</option>
              <option value="partner">Partner</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Preferred Payment Type
            </label>
            <select
              value={paymentKind}
              onChange={(e) => setPaymentKind(e.target.value as PaymentMethodKind)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              {Object.entries(PAYMENT_KIND_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Display Suffix (4 digits max)
            </label>
            <input
              maxLength={4}
              value={paymentLast4}
              onChange={(e) =>
                setPaymentLast4(e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              placeholder="e.g. 4242"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-3">
          <p className="text-xs font-semibold text-slate-700">Billing Address</p>
          <input
            value={line1}
            onChange={(e) => setLine1(e.target.value)}
            placeholder="Street address"
            className="w-full px-3 py-2 rounded-lg border border-slate-200"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="px-3 py-2 rounded-lg border border-slate-200"
            />
            <input
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="State"
              className="px-3 py-2 rounded-lg border border-slate-200"
            />
            <input
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="Postal"
              className="px-3 py-2 rounded-lg border border-slate-200"
            />
            <input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Country"
              className="px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-medium hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white font-medium"
          >
            {editingCustomer ? "Save Changes" : "Create Customer"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
