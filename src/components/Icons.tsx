import React from "react";
import type { PaymentMethodKind } from "@/lib/types";

interface IconProps {
  className?: string;
}

export function ReceivedLogo({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 4h8.5a4.5 4.5 0 0 1 0 9H9l7.5 7H12L6 14v6H5V4Z"
        fill="currentColor"
      />
      <path d="M5 4h3v16H5V4Z" fill="currentColor" />
    </svg>
  );
}

export function DashboardIcon({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="11.5" y="2.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="2.5" y="11.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="11.5" y="11.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function CustomersIcon({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <circle cx="7.5" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M2.5 16c0-2.6 2.2-4.5 5-4.5s5 1.9 5 4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="14" cy="7.5" r="2.2" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M14.5 12c2 .3 3.5 1.8 3.5 4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BillingIcon({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2.5" y="4" width="15" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2.5 8h15" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 12.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function PricingIcon({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M10 2.5 16.5 6.2v7.6L10 17.5 3.5 13.8V6.2L10 2.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M10 10v7.5M10 10l6.5-3.8M10 10 3.5 6.2" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function ReportsIcon({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <circle cx="10" cy="10" r="7.2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 2.8V10l5.2 4.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function SettingsIcon({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <circle cx="10" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M10 2.5v1.6M10 15.9v1.6M17.5 10h-1.6M4.1 10H2.5M15.3 4.7l-1.1 1.1M5.8 14.2l-1.1 1.1M15.3 15.3l-1.1-1.1M5.8 5.8 4.7 4.7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SearchIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <circle cx="9" cy="9" r="5.8" stroke="currentColor" strokeWidth="1.6" />
      <path d="m13.5 13.5 3.7 3.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function FilterSlidersIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 3.5v13M10 3.5v13M15 3.5v13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="5" cy="7" r="1.8" fill="white" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="10" cy="13" r="1.8" fill="white" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="15" cy="8.5" r="1.8" fill="white" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function PlusIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function DotsVerticalIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="10" cy="4.5" r="1.4" />
      <circle cx="10" cy="10" r="1.4" />
      <circle cx="10" cy="15.5" r="1.4" />
    </svg>
  );
}

export function ChevronDownIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="m5.5 7.5 4.5 4.5 4.5-4.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CloseIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="m6 6 8 8M14 6l-8 8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DownloadIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M10 3.5v9m0 0-3.5-3.5M10 12.5l3.5-3.5M4 15.5h12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PaymentBrandMark({ kind }: { kind: PaymentMethodKind }) {
  if (kind === "mastercard") {
    return (
      <span className="inline-flex items-center w-6 h-4 shrink-0" aria-hidden="true">
        <svg viewBox="0 0 24 16" className="w-6 h-4">
          <circle cx="9" cy="8" r="6" fill="#EB001B" />
          <circle cx="15" cy="8" r="6" fill="#F79E1B" fillOpacity="0.88" />
        </svg>
      </span>
    );
  }
  if (kind === "visa") {
    return (
      <span className="inline-flex items-center justify-center w-7 h-4 rounded bg-blue-50 text-[#1A1F71] text-[8px] font-extrabold tracking-tight border border-blue-100 shrink-0">
        VISA
      </span>
    );
  }
  if (kind === "amex") {
    return (
      <span className="inline-flex items-center justify-center w-7 h-4 rounded bg-[#016FD0] text-white text-[7px] font-bold tracking-tight shrink-0">
        AMEX
      </span>
    );
  }
  if (kind === "apple_pay") {
    return (
      <span className="inline-flex items-center justify-center w-7 h-4 rounded bg-zinc-900 text-white text-[7px] font-semibold tracking-tight shrink-0">
        Pay
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center px-1.5 h-4 rounded bg-slate-100 text-slate-700 text-[8px] font-semibold border border-slate-200 shrink-0">
      {kind === "ach" ? "ACH" : kind === "bank_transfer" ? "BANK" : "MANUAL"}
    </span>
  );
}
