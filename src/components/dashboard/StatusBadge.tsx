import type {
  AppointmentPaymentStatus,
  AppointmentStatus,
  TransactionStatus,
} from "@/types/auth";

const APPOINTMENT_STATUS_STYLES: Record<AppointmentStatus, string> = {
  Pending: "border-amber-200 bg-amber-50 text-amber-800",
  Confirmed: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Completed: "border-sky-200 bg-sky-50 text-sky-800",
  Cancelled: "border-slate-200 bg-slate-100 text-slate-600",
};

const PAYMENT_STATUS_STYLES: Record<
  AppointmentPaymentStatus | TransactionStatus,
  string
> = {
  Paid: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Unpaid: "border-amber-200 bg-amber-50 text-amber-800",
  "Pending Verification": "border-amber-200 bg-amber-50 text-amber-800",
  Rejected: "border-rose-200 bg-rose-50 text-rose-700",
  Failed: "border-rose-200 bg-rose-50 text-rose-700",
  Cancelled: "border-slate-200 bg-slate-100 text-slate-600",
};

export function AppointmentStatusBadge({
  status,
}: {
  status: AppointmentStatus;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${APPOINTMENT_STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function PaymentStatusBadge({
  status,
}: {
  status: AppointmentPaymentStatus | TransactionStatus;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${PAYMENT_STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export const formatDate = (isoDate: string): string => {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
};
