import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { BillingProvider } from "@/components/BillingProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Received — Billing & Subscription Management",
  description:
    "Centralized billing, recurring subscriptions, invoicing, and payment tracking platform.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-white text-slate-900">
        <BillingProvider>
          <AppShell>{children}</AppShell>
        </BillingProvider>
      </body>
    </html>
  );
}
