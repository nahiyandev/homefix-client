"use client";

import { useEffect, useState } from "react";
import { Check, Copy, CreditCard, Smartphone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { settingsApi } from "@/lib/api";
import type {
  MfsGateway,
  PaymentGateway,
  PublicSiteSettings,
} from "@/types/auth";

export const isMfsGateway = (gateway: PaymentGateway): gateway is MfsGateway =>
  gateway === "bkash" || gateway === "nagad" || gateway === "rocket";

export const formatPaymentMethodLabel = (method: string): string => {
  const normalized = method.trim().toLowerCase();
  if (normalized === "stripe") return "Stripe";
  if (normalized === "bkash") return "bKash";
  if (normalized === "nagad") return "Nagad";
  if (normalized === "rocket") return "Rocket";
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

function BkashBrandIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-4.5 fill-current"
    >
      <path d="M4.2 5.2L12.6 3l3.1 6.3-6.2 1.8L4.2 5.2zm6.4 7.1l6.1-1.7 3.1 5.6-7.8 4.8-1.4-8.7zm-5.8-5.1l4.8 4.7-2.4 6.6-3.7-3.4 1.3-7.9z" />
    </svg>
  );
}

function NagadBrandIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-4.5 fill-current"
    >
      <path d="M12 2.5C7.03 2.5 3 6.53 3 11.5c0 4.02 2.63 7.42 6.27 8.58l1.23-3.42A5.5 5.5 0 1 1 17.5 11.5c0 2.02-1.09 3.79-2.72 4.74l1.77 3.12C19.2 17.85 21 14.89 21 11.5 21 6.53 16.97 2.5 12 2.5zm0 5.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" />
    </svg>
  );
}

function RocketBrandIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-4.5 fill-current"
    >
      <path d="M12 2.5c3.5 2.1 5.5 5.6 5.5 9.8 0 1.4-.3 2.8-.8 4.1l-2.3-1.4c.3-.9.5-1.8.5-2.7 0-2.6-1-4.8-2.9-6.3-1.9 1.5-2.9 3.7-2.9 6.3 0 .9.2 1.8.5 2.7l-2.3 1.4c-.5-1.3-.8-2.7-.8-4.1 0-4.2 2-7.7 5.5-9.8zm0 7.2a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4zm-2.4 7.7h4.8L12 21.5l-2.4-4.1z" />
    </svg>
  );
}

interface GatewaySelectorProps {
  value: PaymentGateway;
  onChange: (gateway: PaymentGateway) => void;
  disabled?: boolean;
  compact?: boolean;
  bkashNumber?: string;
  nagadNumber?: string;
  rocketNumber?: string;
}

const MOBILE_PROVIDERS: Array<{
  key: MfsGateway;
  label: string;
  activeClass: string;
  hoverClass: string;
  iconBgClass: string;
  renderIcon: () => React.ReactNode;
}> = [
  {
    key: "bkash",
    label: "bKash",
    activeClass: "border-pink-600 bg-pink-50/70 ring-2 ring-pink-500/20",
    hoverClass: "hover:border-pink-300 hover:bg-pink-50/40",
    iconBgClass: "bg-pink-100 text-pink-700",
    renderIcon: () => <BkashBrandIcon />,
  },
  {
    key: "nagad",
    label: "Nagad",
    activeClass: "border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/20",
    hoverClass: "hover:border-orange-300 hover:bg-orange-50/40",
    iconBgClass: "bg-orange-100 text-orange-700",
    renderIcon: () => <NagadBrandIcon />,
  },
  {
    key: "rocket",
    label: "Rocket",
    activeClass: "border-purple-600 bg-purple-50/70 ring-2 ring-purple-500/20",
    hoverClass: "hover:border-purple-300 hover:bg-purple-50/40",
    iconBgClass: "bg-purple-100 text-purple-700",
    renderIcon: () => <RocketBrandIcon />,
  },
];

export function GatewaySelector({
  value,
  onChange,
  disabled = false,
  compact = false,
}: GatewaySelectorProps) {
  const mobileSelected = isMfsGateway(value);

  return (
    <div className="space-y-3">
      {/* 2 Primary Payment Options: Mobile Banking & Stripe (Card) */}
      <div
        role="radiogroup"
        aria-label="Primary payment method"
        className="grid grid-cols-2 gap-2.5 text-left"
      >
        <button
          type="button"
          role="radio"
          aria-checked={mobileSelected}
          disabled={disabled}
          onClick={() => {
            if (!mobileSelected) {
              onChange("bkash");
            }
          }}
          className={`flex items-start gap-2.5 rounded-xl border transition-all ${
            compact ? "p-2.5" : "p-3.5"
          } ${
            mobileSelected
              ? "border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20"
              : "border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/30"
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
            <Smartphone className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-bold text-slate-900 sm:text-sm">
              Mobile Banking
            </span>
            <span className="mt-0.5 block text-[11px] text-slate-600">
              bKash, Nagad, Rocket
            </span>
          </span>
        </button>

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
          <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
            <CreditCard className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-bold text-slate-900 sm:text-sm">
              Stripe (Card)
            </span>
            <span className="mt-0.5 block text-[11px] text-slate-600">
              Visa, Mastercard
            </span>
          </span>
        </button>
      </div>

      {/* Mobile Banking Sub-Options: bKash (Pink), Nagad (Orange), Rocket (Purple) */}
      {mobileSelected ? (
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Select Mobile Banking Provider
          </p>
          <div
            role="radiogroup"
            aria-label="Mobile banking provider"
            className="grid grid-cols-3 gap-2 text-left"
          >
            {MOBILE_PROVIDERS.map((provider) => {
              const isSelected = value === provider.key;
              return (
                <button
                  key={provider.key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={disabled}
                  onClick={() => onChange(provider.key)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-center transition-all sm:flex-row sm:justify-center sm:gap-2 ${
                    isSelected
                      ? provider.activeClass
                      : `border-slate-200 bg-white ${provider.hoverClass}`
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  <span
                    className={`inline-flex size-7 shrink-0 items-center justify-center rounded-lg ${provider.iconBgClass}`}
                  >
                    {provider.renderIcon()}
                  </span>
                  <span className="text-xs font-bold text-slate-900 sm:text-sm">
                    {provider.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

interface MfsPaymentFieldsProps {
  gateway: MfsGateway;
  amount: number;
  receivingNumber?: string;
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
  receivingNumber = "",
  trxId,
  senderNumber,
  onTrxIdChange,
  onSenderNumberChange,
  disabled = false,
  idPrefix = "mfs",
}: MfsPaymentFieldsProps) {
  const [copied, setCopied] = useState(false);
  const label = formatPaymentMethodLabel(gateway);
  const displayNumber = receivingNumber.trim() || "01XXXXXXXXX";

  const accentBorder =
    gateway === "bkash"
      ? "border-pink-200 bg-pink-50/50"
      : gateway === "nagad"
        ? "border-orange-200 bg-orange-50/50"
        : "border-purple-200 bg-purple-50/50";

  const accentBadge =
    gateway === "bkash"
      ? "bg-pink-100 text-pink-800"
      : gateway === "nagad"
        ? "bg-orange-100 text-orange-800"
        : "bg-purple-100 text-purple-800";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayNumber);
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
        {label} app থেকে Send Money করুন, তারপর নিচে Transaction ID দিন।
      </p>

      <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
        <div>
          <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
            {label} Receiving Number
          </p>
          <p className="font-mono text-sm font-bold text-slate-900">
            {displayNumber}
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
