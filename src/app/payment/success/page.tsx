"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  RefreshCw,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import {
  BookingStatusBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { ApiError, BookingApi, paymentApi } from "@/lib/api";
import type { Booking } from "@/types/auth";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const BookingId = searchParams.get("BookingId") || "";
  const sessionId = searchParams.get("session_id") || "";
  const gatewayParam = (searchParams.get("gateway") || "").trim().toLowerCase();
  const isStripeGateway =
    gatewayParam === "stripe" ||
    (Boolean(sessionId) &&
      !["bkash", "nagad", "rocket", "mfs", "mobile_banking"].includes(
        gatewayParam
      ));

  const { user, isLoading: authLoading } = useAuth();

  const [Booking, setBooking] = useState<Booking | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [fetching, setFetching] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const finalizeAttemptedRef = useRef(false);

  const handleDownloadInvoice = async () => {
    if (!Booking) return;
    setDownloading(true);
    try {
      await paymentApi.downloadInvoice(Booking.id);
      toast.success("Invoice PDF downloaded.");
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Unable to download invoice PDF."
      );
    } finally {
      setDownloading(false);
    }
  };

  const handleRetryVerification = useCallback(async () => {
    if (!BookingId || !user) return;
    setRetrying(true);
    setFetchError(null);
    try {
      if (isStripeGateway) {
        try {
          await paymentApi.finalize(BookingId);
        } catch {
          // Non-fatal: still re-read current Booking status below
        }
      }
      const res = await BookingApi.getById(BookingId);
      setBooking(res.Booking);
      if (
        res.Booking.status === "Confirmed" &&
        res.Booking.paymentStatus === "Paid"
      ) {
        toast.success("Payment verified and booking confirmed!");
      } else {
        toast.info("Payment is not confirmed yet. Please try again shortly.");
      }
    } catch (err) {
      setFetchError(
        err instanceof ApiError
          ? err.message
          : "Could not verify Booking status."
      );
    } finally {
      setRetrying(false);
    }
  }, [BookingId, isStripeGateway, user]);

  useEffect(() => {
    if (authLoading || !BookingId || !user) return;

    let active = true;
    let pollTimer: ReturnType<typeof setTimeout> | null = null;
    finalizeAttemptedRef.current = false;

    const isPaidAndConfirmed = (appt: Booking) =>
      appt.status === "Confirmed" && appt.paymentStatus === "Paid";

    const verifyPaymentFlow = async () => {
      setFetching(true);
      setFetchError(null);

      try {
        // Initial read right on page load
        const initialRes = await BookingApi.getById(BookingId);
        if (!active) return;
        setBooking(initialRes.Booking);

        if (isPaidAndConfirmed(initialRes.Booking)) {
          setFetching(false);
          return;
        }

        // Wait 1.5s to give the webhook a chance to complete naturally
        await new Promise<void>((resolve) => {
          pollTimer = setTimeout(resolve, 1500);
        });
        if (!active) return;

        const midRes = await BookingApi.getById(BookingId);
        if (!active) return;
        setBooking(midRes.Booking);

        if (isPaidAndConfirmed(midRes.Booking)) {
          setFetching(false);
          return;
        }

        // Wait another 1.5s (total 3 seconds since load)
        await new Promise<void>((resolve) => {
          pollTimer = setTimeout(resolve, 1500);
        });
        if (!active) return;

        const threeSecRes = await BookingApi.getById(BookingId);
        if (!active) return;
        setBooking(threeSecRes.Booking);

        if (isPaidAndConfirmed(threeSecRes.Booking)) {
          setFetching(false);
          return;
        }

        // Stripe-only fallback: after 3 seconds without webhook confirmation, call finalize once
        if (isStripeGateway && !finalizeAttemptedRef.current) {
          finalizeAttemptedRef.current = true;
          try {
            await paymentApi.finalize(BookingId);
          } catch {
            // If Stripe still reports unpaid (409) or error, re-read status and show fallback UI
          }
          if (!active) return;

          const postFinalizeRes = await BookingApi.getById(BookingId);
          if (!active) return;
          setBooking(postFinalizeRes.Booking);
        }

        setFetching(false);
      } catch (err) {
        if (active) {
          setFetchError(
            err instanceof ApiError
              ? err.message
              : "Could not verify Booking status."
          );
          setFetching(false);
        }
      }
    };

    void verifyPaymentFlow();

    return () => {
      active = false;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [BookingId, authLoading, isStripeGateway, user]);

  const isLoading = authLoading || fetching;
  const error = !authLoading && !BookingId
    ? "No Booking reference was provided."
    : !authLoading && !user
      ? "Please sign in to view your confirmed Booking details."
      : fetchError;

  const isConfirmedAndPaid =
    Booking?.status === "Confirmed" &&
    Booking?.paymentStatus === "Paid";

  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50/60 px-4 py-14">
      <Card className="w-full max-w-lg border-slate-200 bg-white shadow-sm">
        <CardContent className="space-y-6 p-8 text-center">
          {isLoading || authLoading ? (
            <div className="flex flex-col items-center gap-3 py-8">
              <Loader2 className="size-8 animate-spin text-teal-600" />
              <p className="text-sm text-slate-600">
                Verifying your Booking payment status...
              </p>
            </div>
          ) : error || !Booking ? (
            <div className="space-y-4">
              <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <AlertTriangle className="size-7" />
              </span>
              <h1 className="text-2xl font-bold text-slate-900">
                Unable to Verify Payment
              </h1>
              <p className="text-sm text-slate-600">
                {error || "Booking details could not be loaded."}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {!user ? (
                  <Link href="/login">
                    <Button type="button">Sign in</Button>
                  </Link>
                ) : null}
                <Link href="/dashboard/Customer">
                  <Button type="button" variant="outline">
                    Go to Customer Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          ) : isConfirmedAndPaid ? (
            <>
              <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="size-8" />
              </span>

              <div className="space-y-1.5">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  Payment Successful &amp; Booking Confirmed
                </h1>
                <p className="text-sm text-slate-600">
                  Your consultation has been confirmed and recorded in your
                  dashboard.
                </p>
              </div>

              <div className="space-y-3 rounded-xl border border-teal-100 bg-teal-50/40 p-5 text-left text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-semibold text-slate-900">
                    <Stethoscope className="size-4 text-teal-600" />
                    {Booking.Provider?.name || "Verified Specialist"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <BookingStatusBadge status={Booking.status} />
                    <PaymentStatusBadge status={Booking.paymentStatus} />
                  </div>
                </div>

                {Booking.Provider?.department ? (
                  <p className="text-xs font-medium text-teal-700">
                    {Booking.Provider.department}
                    {Booking.Provider.clinic
                      ? ` · ${Booking.Provider.clinic}`
                      : ""}
                  </p>
                ) : null}

                <div className="grid gap-2 border-t border-teal-100 pt-3 text-xs text-slate-700 sm:grid-cols-2">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock className="size-3.5 text-teal-600" />
                    {formatDate(Booking.date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5 text-teal-600" />
                    {Booking.slotTime}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-teal-100 pt-3">
                  <span className="text-xs text-slate-600">Amount Paid</span>
                  <span className="text-base font-bold text-teal-800">
                    ৳{Booking.consultationFee.toLocaleString()}
                  </span>
                </div>

                {Booking.transactionId ? (
                  <p className="text-[11px] text-slate-500">
                    Transaction ID:{" "}
                    <span className="font-mono text-slate-700">
                      {Booking.transactionId}
                    </span>
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={downloading}
                  onClick={handleDownloadInvoice}
                  className="gap-2"
                >
                  {downloading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Generating PDF...
                    </>
                  ) : (
                    <>
                      <Download className="size-4 text-teal-600" />
                      Download Invoice
                    </>
                  )}
                </Button>
                <Link href="/dashboard/Customer">
                  <Button type="button" size="lg" className="gap-2">
                    Go to Customer Dashboard
                    <ArrowRight className="size-4" />
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <AlertTriangle className="size-7" />
              </span>
              <h1 className="text-2xl font-bold text-slate-900">
                Payment Not Confirmed Yet
              </h1>
              <p className="text-sm text-slate-600">
                This Booking is currently marked{" "}
                <strong>{Booking.status}</strong> with payment status{" "}
                <strong>{Booking.paymentStatus}</strong>.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button
                  type="button"
                  disabled={retrying}
                  onClick={() => void handleRetryVerification()}
                  className="gap-2"
                >
                  {retrying ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="size-4" />
                      Retry Verification
                    </>
                  )}
                </Button>
                <Link href="/dashboard/Customer/Bookings">
                  <Button type="button" variant="outline">
                    Check My Bookings
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center p-12 text-sm text-slate-500">
          Loading payment confirmation...
        </main>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
