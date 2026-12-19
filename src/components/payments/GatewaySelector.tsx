"use client";

import { CreditCard, Landmark } from "lucide-react";
import type { PaymentGateway } from "@/types/auth";

export const formatPaymentMethodLabel = (method: string): string => {
  const normalized = method.trim().toLowerCase();
  if (normalized === "stripe") return "Stripe";
  if (normalized === "sslcommerz") return "SSLCommerz";
  return method || "SSLCommerz";
};

interface GatewaySelectorProps {
  value: PaymentGateway;
  onChange: (gateway: PaymentGateway) => void;
  disabled?: boolean;
  compact?: boolean;
}

export function GatewaySelector({
  value,
  onChange,
  disabled = false,
  compact = false,
}: GatewaySelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Payment gateway"
      className={
        compact
          ? "grid grid-cols-2 gap-2 text-left"
          : "grid gap-3 text-left sm:grid-cols-2"
      }
    >
      <button
        type="button"
        role="radio"
        aria-checked={value === "stripe"}
        disabled={disabled}
        onClick={() => onChange("stripe")}
        className={`flex items-start gap-2.5 rounded-xl border transition-all ${
          compact ? "p-2.5" : "p-3.5"
        } ${
          value === "stripe"
            ? "border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20"
            : "border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/30"
        } disabled:cursor-not-allowed disabled:opacity-60`}
      >
        <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
          <CreditCard className="size-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-slate-900">
            Stripe
          </span>
          <span className="mt-0.5 block text-xs text-slate-600">
            Card payment option (Test mode)
          </span>
        </span>
      </button>

      <button
        type="button"
        role="radio"
        aria-checked={value === "sslcommerz"}
        disabled={disabled}
        onClick={() => onChange("sslcommerz")}
        className={`flex items-start gap-2.5 rounded-xl border transition-all ${
          compact ? "p-2.5" : "p-3.5"
        } ${
          value === "sslcommerz"
            ? "border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20"
            : "border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/30"
        } disabled:cursor-not-allowed disabled:opacity-60`}
      >
        <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
          <Landmark className="size-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-slate-900">
            SSLCommerz
          </span>
          <span className="mt-0.5 block text-xs text-slate-600">
            Local cards, mobile banking &amp; net banking (Sandbox)
          </span>
        </span>
      </button>
    </div>
  );
}
