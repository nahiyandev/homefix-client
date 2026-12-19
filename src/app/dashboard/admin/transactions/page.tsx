"use client";

import { Fragment, useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Receipt,
  Smartphone,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { formatPaymentMethodLabel } from "@/components/payments/GatewaySelector";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError, adminApi, paymentApi } from "@/lib/api";
import type { AdminTransaction } from "@/types/auth";

const STATUS_TABS = [
  { key: "all", label: "All Statuses" },
  { key: "pending", label: "Pending Verification" },
  { key: "paid", label: "Paid" },
  { key: "rejected", label: "Rejected" },
  { key: "unpaid", label: "Unpaid" },
  { key: "failed", label: "Failed" },
] as const;

const GATEWAY_TABS = [
  { key: "all", label: "All" },
  { key: "stripe", label: "Stripe" },
  { key: "mobile", label: "Mobile Banking" },
] as const;

const MOBILE_SUB_TABS = [
  { key: "mobile", label: "All Mobile Banking" },
  { key: "bkash", label: "bKash" },
  { key: "nagad", label: "Nagad" },
  { key: "rocket", label: "Rocket" },
] as const;

const PAGE_LIMIT = 10;

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [gatewayFilter, setGatewayFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [exportingCsv, setExportingCsv] = useState(false);

  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      await adminApi.exportCsv("transactions");
      toast.success("Transactions CSV exported.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to export transactions CSV."
      );
    } finally {
      setExportingCsv(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadTransactions = async () => {
      setIsLoading(true);
      try {
        const res = await adminApi.transactions({
          status: statusFilter,
          gateway: gatewayFilter,
          page,
          pageSize: PAGE_LIMIT,
        });
        if (active) {
          setTransactions(res.data);
          setTotal(res.pagination.totalItems);
          setTotalPages(res.pagination.totalPages);
          setHasNext(res.pagination.hasNext);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load transactions."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadTransactions();

    return () => {
      active = false;
    };
  }, [page, statusFilter, gatewayFilter]);

  const handleVerifyMfs = async (
    tx: AdminTransaction,
    action: "approve" | "reject",
    reason?: string
  ) => {
    if (action === "reject" && !reason?.trim()) {
      toast.error("Please enter a reason before rejecting this payment.");
      return;
    }

    setVerifyingId(tx.id);
    try {
      const res = await paymentApi.verifyMfs(tx.id, {
        action,
        ...(reason?.trim() ? { reason: reason.trim() } : {}),
      });

      setTransactions((prev) =>
        prev.map((item) =>
          item.id === tx.id
            ? {
                ...item,
                status: res.transaction.status,
                mfsStatus: res.transaction.mfsStatus,
                mfsVerifiedAt: res.transaction.mfsVerifiedAt,
                mfsRejectReason: res.transaction.mfsRejectReason,
              }
            : item
        )
      );
      setRejectingId(null);
      setRejectReason("");
      toast.success(
        action === "approve"
          ? `${formatPaymentMethodLabel(tx.method)} payment verified and appointment confirmed.`
          : `${formatPaymentMethodLabel(tx.method)} payment rejected.`
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to verify mobile banking payment."
      );
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-linear-to-r from-amber-50 via-white to-amber-50/60 p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-amber-800 uppercase">
            Financial Audit
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Transaction Audit
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review platform-wide Stripe and Mobile Banking (bKash, Nagad, Rocket)
            payment transactions.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={exportingCsv}
          onClick={() => void handleExportCsv()}
          className="shrink-0 gap-1.5 border-amber-200 bg-white text-amber-800 hover:bg-amber-50"
        >
          {exportingCsv ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Gateway:</span>
          {GATEWAY_TABS.map((tab) => {
            const active =
              tab.key === "mobile"
                ? gatewayFilter === "mobile" ||
                  gatewayFilter === "bkash" ||
                  gatewayFilter === "nagad" ||
                  gatewayFilter === "rocket"
                : gatewayFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setGatewayFilter(tab.key);
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-amber-600 text-white shadow-2xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {gatewayFilter === "mobile" ||
        gatewayFilter === "bkash" ||
        gatewayFilter === "nagad" ||
        gatewayFilter === "rocket" ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
            <span className="text-xs font-semibold text-slate-500">
              Provider:
            </span>
            {MOBILE_SUB_TABS.map((sub) => {
              const active = gatewayFilter === sub.key;
              return (
                <button
                  key={sub.key}
                  type="button"
                  onClick={() => {
                    setGatewayFilter(sub.key);
                    setPage(1);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-teal-600 text-white shadow-2xs"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs font-semibold text-slate-500">Status:</span>
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.key);
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </CardContent>
        </Card>
      ) : transactions.length === 0 ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <Receipt className="size-6" />
            </span>
            <h2 className="text-lg font-semibold text-slate-900">
              No matching transactions
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              Payment records matching the selected gateway and status filter
              will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <p className="text-xs text-slate-500">
            {total} {total === 1 ? "transaction" : "transactions"} recorded
          </p>

          <Card className="overflow-hidden rounded-2xl border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5 font-semibold">Date</th>
                    <th className="px-4 py-3.5 font-semibold">Patient</th>
                    <th className="px-4 py-3.5 font-semibold">Gateway</th>
                    <th className="px-4 py-3.5 font-semibold">
                      TrxID &amp; Sender
                    </th>
                    <th className="px-4 py-3.5 font-semibold">Amount</th>
                    <th className="px-4 py-3.5 font-semibold">Status</th>
                    <th className="px-4 py-3.5 text-right font-semibold">
                      Verify
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((tx) => {
                    const isMfs =
                      tx.gateway === "bkash" ||
                      tx.gateway === "nagad" ||
                      tx.gateway === "rocket";
                    const isPendingMfs = isMfs && tx.mfsStatus === "pending";
                    const isBusy = verifyingId === tx.id;
                    const isRejecting = rejectingId === tx.id;

                    return (
                      <Fragment key={tx.id}>
                        <tr className="hover:bg-amber-50/40">
                          <td className="whitespace-nowrap px-4 py-4 align-top text-xs text-slate-700">
                            {formatDate(tx.date)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 align-top font-semibold text-slate-900">
                            {tx.patientName}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 align-top">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                tx.gateway === "bkash"
                                  ? "border-pink-200 bg-pink-50 text-pink-700"
                                  : tx.gateway === "nagad"
                                    ? "border-orange-200 bg-orange-50 text-orange-700"
                                    : tx.gateway === "rocket"
                                      ? "border-purple-200 bg-purple-50 text-purple-700"
                                      : "border-indigo-200 bg-indigo-50 text-indigo-700"
                              }`}
                            >
                              {isMfs ? <Smartphone className="size-3" /> : null}
                              {formatPaymentMethodLabel(
                                tx.gateway || tx.method
                              )}
                            </span>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <p className="font-mono text-xs font-semibold text-slate-900">
                              {tx.mfsTransactionId || tx.transactionId}
                            </p>
                            {tx.mfsSenderNumber ? (
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                From: {tx.mfsSenderNumber}
                              </p>
                            ) : null}
                            {tx.mfsRejectReason ? (
                              <p className="mt-1 text-[11px] font-medium text-rose-600">
                                Reason: {tx.mfsRejectReason}
                              </p>
                            ) : null}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 align-top font-bold text-slate-900 tabular-nums">
                            ৳{tx.amount.toLocaleString()}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 align-top">
                            <PaymentStatusBadge status={tx.status} />
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 align-top text-right">
                            {isPendingMfs ? (
                              <div className="flex items-center justify-end gap-1.5">
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleVerifyMfs(tx, "approve")
                                  }
                                  className="h-8 gap-1 rounded-lg bg-emerald-600 px-2.5 text-xs text-white hover:bg-emerald-700"
                                >
                                  {isBusy ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="size-3.5" />
                                  )}
                                  Approve
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  disabled={isBusy}
                                  onClick={() => {
                                    if (isRejecting) {
                                      setRejectingId(null);
                                      setRejectReason("");
                                    } else {
                                      setRejectingId(tx.id);
                                      setRejectReason("");
                                    }
                                  }}
                                  className="h-8 gap-1 rounded-lg border-rose-200 px-2.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                >
                                  <XCircle className="size-3.5" />
                                  Reject
                                </Button>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400">
                                &mdash;
                              </span>
                            )}
                          </td>
                        </tr>

                        {isPendingMfs && isRejecting ? (
                          <tr className="bg-rose-50/50">
                            <td colSpan={7} className="px-4 py-3">
                              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <Input
                                  placeholder="..."
                                  aria-label="Rejection reason"
                                  value={rejectReason}
                                  onChange={(e) =>
                                    setRejectReason(e.target.value)
                                  }
                                  disabled={isBusy}
                                  className="bg-white"
                                />
                                <div className="flex items-center gap-2">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="destructive"
                                    disabled={isBusy}
                                    onClick={() =>
                                      void handleVerifyMfs(
                                        tx,
                                        "reject",
                                        rejectReason
                                      )
                                    }
                                  >
                                    Confirm Reject
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    disabled={isBusy}
                                    onClick={() => {
                                      setRejectingId(null);
                                      setRejectReason("");
                                    }}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        ) : null}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="gap-1"
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <span className="px-2 text-xs text-slate-600">
                Page {page} of {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="gap-1"
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
