"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { formatPaymentMethodLabel } from "@/components/payments/GatewaySelector";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ApiError, paymentApi } from "@/lib/api";
import type { Transaction } from "@/types/auth";

export default function PatientPaymentsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleDownloadInvoice = async (appointmentId: string) => {
    setDownloadingId(appointmentId);
    try {
      await paymentApi.downloadInvoice(appointmentId);
      toast.success("Invoice PDF downloaded.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to download invoice PDF."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  useEffect(() => {
    let active = true;

    const loadPayments = async () => {
      setIsLoading(true);
      try {
        const res = await paymentApi.mine();
        if (active) {
          setTransactions(res.transactions);
        }
      } catch (error) {
        if (active) {
          const message =
            error instanceof ApiError
              ? error.message
              : "Failed to load your payment history.";
          toast.error(message);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadPayments();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Billing &amp; Transactions
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Payment History
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review your consultation payments and transaction records.
        </p>
      </div>

      {isLoading ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="space-y-3 p-6">
            {Array.from({ length: 3 }).map((_, idx) => (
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
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-teal-50 text-teal-600">
              <CreditCard className="size-6" />
            </span>
            <h2 className="text-lg font-semibold text-slate-900">
              No payments yet
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              No payments yet — your payment history will appear here after your
              first booking.
            </p>
            <Link href="/doctors" className="mt-2">
              <Button type="button" variant="outline" className="gap-2">
                Find a Specialist
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Date</th>
                  <th className="px-5 py-3.5 font-semibold">Transaction ID</th>
                  <th className="px-5 py-3.5 font-semibold">Method</th>
                  <th className="px-5 py-3.5 font-semibold">Amount</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Invoice
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => {
                  const canDownload =
                    tx.status === "Paid" && Boolean(tx.appointment);
                  const isDownloading =
                    Boolean(tx.appointment) &&
                    downloadingId === tx.appointment;

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                        {formatDate(tx.date)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-slate-800">
                        <p>{tx.mfsTransactionId || tx.transactionId}</p>
                        {tx.mfsSenderNumber ? (
                          <p className="mt-0.5 font-sans text-[11px] text-slate-500">
                            From: {tx.mfsSenderNumber}
                          </p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            tx.gateway === "bkash"
                              ? "border-pink-200 bg-pink-50 text-pink-700"
                              : tx.gateway === "nagad"
                                ? "border-orange-200 bg-orange-50 text-orange-700"
                                : tx.gateway === "rocket"
                                  ? "border-purple-200 bg-purple-50 text-purple-700"
                                  : tx.method.trim().toLowerCase() === "stripe"
                                    ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                                    : "border-teal-200 bg-teal-50 text-teal-800"
                          }`}
                        >
                          {formatPaymentMethodLabel(tx.gateway || tx.method)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900">
                        ৳{tx.amount.toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <PaymentStatusBadge status={tx.status} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        {canDownload && tx.appointment ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isDownloading}
                            onClick={() =>
                              handleDownloadInvoice(tx.appointment!)
                            }
                            className="gap-1.5"
                          >
                            {isDownloading ? (
                              <>
                                <Loader2 className="size-3.5 animate-spin" />
                                Generating...
                              </>
                            ) : (
                              <>
                                <Download className="size-3.5 text-teal-600" />
                                Download Invoice
                              </>
                            )}
                          </Button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
