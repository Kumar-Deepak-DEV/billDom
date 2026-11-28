"use client";

import React, { useEffect } from "react";
import type {
  Customer,
  InvoiceStatus,
  PaymentMethodSummary,
  PaymentStatus,
  SubscriptionStatus,
} from "@/lib/types";
import { CloseIcon, PaymentBrandMark } from "./Icons";

type AnyStatus =
  | SubscriptionStatus
  | InvoiceStatus
  | PaymentStatus
  | "enabled"
  | "disabled";

const STATUS_STYLES: Record<
  AnyStatus,
  { bg: string; text: string; label: string }
> = {
  active: { bg: "bg-[#e7f6ec]", text: "text-[#177d42]", label: "Active" },
  paid: { bg: "bg-[#e7f6ec]", text: "text-[#177d42]", label: "Paid" },
  succeeded: { bg: "bg-[#e7f6ec]", text: "text-[#177d42]", label: "Succeeded" },
  enabled: { bg: "bg-[#e7f6ec]", text: "text-[#177d42]", label: "Enabled" },
  paused: { bg: "bg-[#fef3c7]", text: "text-[#b45309]", label: "Paused" },
  pending: { bg: "bg-[#fef3c7]", text: "text-[#b45309]", label: "Pending" },
  past_due: { bg: "bg-[#fdecec]", text: "text-[#d92d20]", label: "Past Due" },
  overdue: { bg: "bg-[#fdecec]", text: "text-[#d92d20]", label: "Overdue" },
  failed: { bg: "bg-[#fdecec]", text: "text-[#d92d20]", label: "Failed" },
  cancelled: { bg: "bg-slate-100", text: "text-slate-600", label: "Cancelled" },
  draft: { bg: "bg-slate-100", text: "text-slate-600", label: "Draft" },
  disabled: { bg: "bg-slate-100", text: "text-slate-500", label: "Disabled" },
};

export function StatusBadge({
  status,
  overrideLabel,
}: {
  status: AnyStatus;
  overrideLabel?: string;
}) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium ${style.bg} ${style.text}`}
    >
      {overrideLabel ?? style.label}
    </span>
  );
}

export function PaymentMethodDisplay({
  method,
}: {
  method: PaymentMethodSummary;
}) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-slate-700 whitespace-nowrap">
      <PaymentBrandMark kind={method.kind} />
      {method.last4 ? (
        <span className="font-mono text-xs tracking-wide text-slate-600">
          •••• {method.last4}
        </span>
      ) : (
        <span className="text-xs font-medium text-slate-600">{method.label}</span>
      )}
    </span>
  );
}

export function CustomerAvatar({
  customer,
  size = "md",
}: {
  customer?: Pick<Customer, "name" | "avatarColor" | "avatarInitials">;
  size?: "sm" | "md" | "lg";
}) {
  const dims =
    size === "sm"
      ? "w-7 h-7 text-xs"
      : size === "lg"
        ? "w-10 h-10 text-sm"
        : "w-8 h-8 text-xs";
  return (
    <span
      className={`${dims} rounded-lg inline-flex items-center justify-center font-semibold text-white shrink-0 shadow-xs`}
      style={{ backgroundColor: customer?.avatarColor ?? "#64748b" }}
      aria-hidden="true"
    >
      {customer?.avatarInitials ?? "?"}
    </span>
  );
}

export function FilterChip({
  label,
  value,
  onClear,
}: {
  label: string;
  value: string;
  onClear?: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-200 bg-white text-xs text-slate-600 shadow-[0_1px_1px_rgba(0,0,0,0.02)]">
      <span className="text-slate-400">{label}</span>
      <span className="text-slate-300">|</span>
      <span className="font-medium text-slate-800">{value}</span>
      {onClear ? (
        <button
          type="button"
          onClick={onClear}
          className="ml-0.5 rounded-full p-0.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label={`Clear ${label} filter`}
        >
          <CloseIcon className="w-3 h-3" />
        </button>
      ) : null}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidthClass} rounded-xl bg-white border border-slate-200 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{title}</h2>
            {subtitle ? (
              <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function SlideOverDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  widthClass = "max-w-xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  widthClass?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${widthClass} bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            {subtitle ? (
              <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close panel"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
