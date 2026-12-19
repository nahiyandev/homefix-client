"use client";

import { useEffect, useState } from "react";
import { Check, Copy, CreditCard, Smartphone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { settingsApi } from "@/lib/api";
import type { MfsGateway, PaymentGateway, PublicSiteSettings } from "@/types/auth";

export const formatPaymentMethodLabel = (method: string): string => {
  const normalized = method.trim().toLowerCase();
  if (normalized === "stripe") return "Stripe";
  if (normalized === "bkash") return "bKash";
  if (normalized === "nagad") return "Nagad";
  if (normalized === "sslcommerz") return "SSLCommerz";
  return method || "Stripe";
};

export const isValidMfsSenderNumber = (raw: string): boolean => {
  const compact = raw.replace(/[\s-]/g, "").trim();
  return /^01[3-9]\d{8}$/.test(compact);
};

export function usePublicPaymentSettings() {
  const [settings, setSettings] = useState<PublicSiteSettings>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    settingsApi
      .public()
      .then((res) => {
        if (active) {
          setSettings(res.settings || {});
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) {
          setLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return { settings, loaded };
}

interface GatewaySelectorProps {
  value: PaymentGateway;
  onChange: (gateway: PaymentGateway) => void;
  disabled?: boolean;
  compact?: boolean;
  bkashNumber?: string;
  nagadNumber?: string;
}

export function GatewaySelector({
  value,
  onChange,
  disabled = false,
  compact = false,
  bkashNumber,
  nagadNumber,
}: GatewaySelectorProps) {
  const { settings } = usePublicPaymentSettings();
  const effectiveBkash =
    bkashNumber !== undefined ? bkashNumber : settings.bkashNumber;
  const effectiveNagad =
    nagadNumber !== undefined ? nagadNumber : settings.nagadNumber;

  const hasBkash = Boolean(effectiveBkash?.trim());
  const hasNagad = Boolean(effectiveNagad?.trim());

  const optionCount = 1 + (hasBkash ? 1 : 0) + (hasNagad ? 1 : 0);
  const gridClass =
    optionCount === 1
      ? "grid grid-cols-1 gap-2 text-left"
      : optionCount === 2
        ? compact
          ? "grid grid-cols-2 gap-2 text-left"
          : "grid gap-3 text-left sm:grid-cols-2"
        : compact
          ? "grid grid-cols-3 gap-2 text-left"
          : "grid gap-2.5 text-left sm:grid-cols-3";

  return (
    <div role="radiogroup" aria-label="Payment method" className={gridClass}>
      {/* Stripe (Card) — always available */}
      <button
        type="button"
        role="radio"
        aria-checked={value === "stripe"}
        disabled={disabled}
        onClick={() => onChange("stripe")}
        className={`flex items-start gap-2.5 rounded-xl border transition-all ${
          compact ? "p-2.5" : "p-3"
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
          <span className="block text-xs font-semibold text-slate-900 sm:text-sm">
            Stripe (Card)
          </span>
          <span className="mt-0.5 block text-[11px] text-slate-600">
            Instant card checkout
          </span>
        </span>
      </button>

      {/* bKash — shown ONLY when admin configured bkashNumber */}
      {hasBkash ? (
        <button
          type="button"
          role="radio"
          aria-checked={value === "bkash"}
          disabled={disabled}
          onClick={() => onChange("bkash")}
          className={`flex items-start gap-2.5 rounded-xl border transition-all ${
            compact ? "p-2.5" : "p-3"
          } ${
            value === "bkash"
              ? "border-pink-500 bg-pink-50/70 ring-2 ring-pink-500/20"
              : "border-slate-200 bg-white hover:border-pink-300 hover:bg-pink-50/30"
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-pink-100 text-pink-700">
            <Smartphone className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-slate-900 sm:text-sm">
              bKash
            </span>
            <span className="mt-0.5 block text-[11px] text-slate-600">
              Send Money + TrxID
            </span>
          </span>
        </button>
      ) : null}

      {/* Nagad — shown ONLY when admin configured nagadNumber */}
      {hasNagad ? (
        <button
          type="button"
          role="radio"
          aria-checked={value === "nagad"}
          disabled={disabled}
          onClick={() => onChange("nagad")}
          className={`flex items-start gap-2.5 rounded-xl border transition-all ${
            compact ? "p-2.5" : "p-3"
          } ${
            value === "nagad"
              ? "border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/20"
              : "border-slate-200 bg-white hover:border-orange-300 hover:bg-orange-50/30"
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-700">
            <Smartphone className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-slate-900 sm:text-sm">
              Nagad
            </span>
            <span className="mt-0.5 block text-[11px] text-slate-600">
              Send Money + TrxID
            </span>
          </span>
        </button>
      ) : null}
    </div>
  );
}

interface MfsPaymentFieldsProps {
  gateway: MfsGateway;
  amount: number;
  receivingNumber: string;
  trxId: string;
  senderNumber: string;
  onTrxIdChange: (value: string) => void;
  onSenderNumberChange: (value: string) => void;
  disabled?: boolean;
  idPrefix?: string;
}

export function MfsPaymentFields({
  gateway,
  amount,
  receivingNumber,
  trxId,
  senderNumber,
  onTrxIdChange,
  onSenderNumberChange,
  disabled = false,
  idPrefix = "mfs",
}: MfsPaymentFieldsProps) {
  const [copied, setCopied] = useState(false);
  const label = gateway === "bkash" ? "bKash" : "Nagad";
  const accentBorder =
    gateway === "bkash"
      ? "border-pink-200 bg-pink-50/50"
      : "border-orange-200 bg-orange-50/50";
  const accentBadge =
    gateway === "bkash"
      ? "bg-pink-100 text-pink-800"
      : "bg-orange-100 text-orange-800";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(receivingNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard optional
    }
  };

  return (
    <div className={`space-y-3 rounded-xl border p-4 ${accentBorder}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${accentBadge}`}
        >
          <Smartphone className="size-3.5" />
          {label} Send Money
        </span>
        <span className="text-sm font-bold text-slate-900 tabular-nums">
          Amount: ৳{amount.toLocaleString()}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-slate-700">
        আপনার {label} app থেকে নিচের নম্বরে{" "}
        <strong>৳{amount.toLocaleString()} Send Money</strong> করুন, তারপর নিচে
        Transaction ID দিন।
      </p>

      <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
        <div>
          <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
            {label} Receiving Number
          </p>
          <p className="font-mono text-sm font-bold text-slate-900">
            {receivingNumber}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-600" />
              Copied
            </>
          ) : (
            <>
              <Copy className="size-3.5" />
              Copy
            </>
          )}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label
            htmlFor={`${idPrefix}-trx-id`}
            className="text-xs font-semibold text-slate-700"
          >
            Transaction ID (TrxID) <span className="text-rose-600">*</span>
          </Label>
          <Input
            id={`${idPrefix}-trx-id`}
            type="text"
            placeholder="..."
            value={trxId}
            onChange={(e) => onTrxIdChange(e.target.value)}
            disabled={disabled}
            className="bg-white font-mono text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label
            htmlFor={`${idPrefix}-sender-number`}
            className="text-xs font-semibold text-slate-700"
          >
            আপনার {label} নম্বর <span className="text-rose-600">*</span>
          </Label>
          <Input
            id={`${idPrefix}-sender-number`}
            type="tel"
            placeholder="..."
            value={senderNumber}
            onChange={(e) => onSenderNumberChange(e.target.value)}
            disabled={disabled}
            className="bg-white font-mono text-xs"
          />
          <p className="text-[10px] text-slate-500">11 digits: 01XXXXXXXXX</p>
        </div>
      </div>
    </div>
  );
}
