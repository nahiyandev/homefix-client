"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Ban,
  CalendarClock,
  CreditCard,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import {
  BookingStatusBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { GatewaySelector } from "@/components/payments/GatewaySelector";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { ApiError, BookingApi, paymentApi } from "@/lib/api";
import type { Booking, PaymentGateway } from "@/types/auth";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const BookingId = searchParams.get("BookingId") || "";
  const { user, isLoading: authLoading } = useAuth();

  const [Booking, setBooking] = useState<Booking | null>(null);
  const [fetching, setFetching] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [gateway, setGateway] = useState<PaymentGateway>("stripe");

  useEffect(() => {
    if (authLoading || !BookingId || !user) {
      return;
    }

    let active = true;
    const loadBooking = async () => {
      setFetching(true);
      try {
        const res = await BookingApi.getById(BookingId);
        if (active) {
          setBooking(res.Booking);
        }
      } catch {
        // Keep clean cancellation screen even if Booking lookup fails
      } finally {
        if (active) {
          setFetching(false);
        }
      }
    };

    void loadBooking();
    return () => {
      active = false;
    };
  }, [BookingId, authLoading, user]);

  const isLoading = authLoading || fetching;

  const handleRetryPayment = async () => {
    if (!Booking) return;
    setRetrying(true);
    try {
      const res = await paymentApi.initiate(Booking.id, gateway);
      window.location.assign(res.gatewayUrl);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Unable to restart payment right now."
      );
      setRetrying(false);
    }
  };

  const ProviderUrl = Booking?.Provider?.id
    ? `/providers/${Booking.Provider.id}#book-slot`
    : "/providers";

  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50/60 px-4 py-14">
      <Card className="w-full max-w-lg border-slate-200 bg-white shadow-sm">
        <CardContent className="space-y-6 p-8 text-center">
          <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <Ban className="size-8" />
          </span>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Payment Cancelled
            </h1>
            <p className="text-sm text-slate-600">
              You cancelled checkout before completing payment. Your Booking
              is <strong>not confirmed</strong> and the time slot has been
              released.
            </p>
          </div>

          {isLoading ? (
            <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
          ) : Booking ? (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">
                  {Booking.Provider?.name || "Service Provider"}
                </span>
                <div className="flex items-center gap-1.5">
                  <BookingStatusBadge status={Booking.status} />
                  <PaymentStatusBadge status={Booking.paymentStatus} />
                </div>
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <CalendarClock className="size-3.5 text-teal-600" />
                {formatDate(Booking.date)} at {Booking.slotTime} &middot;
                ৳{Booking.consultationFee.toLocaleString()}
              </p>
            </div>
          ) : null}

          {Booking &&
          Booking.status === "Pending" &&
          Booking.paymentStatus !== "Paid" ? (
            <GatewaySelector
              value={gateway}
              onChange={setGateway}
              disabled={retrying}
              compact
            />
          ) : null}

          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {Booking &&
            Booking.status === "Pending" &&
            Booking.paymentStatus !== "Paid" ? (
              <Button
                type="button"
                size="lg"
                disabled={retrying}
                onClick={handleRetryPayment}
                className="gap-2"
              >
                {retrying ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Redirecting...
                  </>
                ) : (
                  <>
                    <CreditCard className="size-4" />
                    Try Payment Again
                  </>
                )}
              </Button>
            ) : null}

            <Link href={ProviderUrl}>
              <Button type="button" variant="outline" size="lg">
                Pick Another Slot
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center p-12 text-sm text-slate-500">
          Loading payment status...
        </main>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
