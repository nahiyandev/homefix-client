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
  AppointmentStatusBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { GatewaySelector } from "@/components/payments/GatewaySelector";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { ApiError, appointmentApi, paymentApi } from "@/lib/api";
import type { Appointment, PaymentGateway } from "@/types/auth";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointmentId") || "";
  const { user, isLoading: authLoading } = useAuth();

  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [fetching, setFetching] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [gateway, setGateway] = useState<PaymentGateway>("sslcommerz");

  useEffect(() => {
    if (authLoading || !appointmentId || !user) {
      return;
    }

    let active = true;
    const loadAppointment = async () => {
      setFetching(true);
      try {
        const res = await appointmentApi.getById(appointmentId);
        if (active) {
          setAppointment(res.appointment);
        }
      } catch {
        // Keep clean cancellation screen even if appointment lookup fails
      } finally {
        if (active) {
          setFetching(false);
        }
      }
    };

    void loadAppointment();
    return () => {
      active = false;
    };
  }, [appointmentId, authLoading, user]);

  const isLoading = authLoading || fetching;

  const handleRetryPayment = async () => {
    if (!appointment) return;
    setRetrying(true);
    try {
      const res = await paymentApi.initiate(appointment.id, gateway);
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

  const doctorUrl = appointment?.doctor?.id
    ? `/doctors/${appointment.doctor.id}#book-slot`
    : "/doctors";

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
              You cancelled checkout before completing payment. Your appointment
              is <strong>not confirmed</strong> and the time slot has been
              released.
            </p>
          </div>

          {isLoading ? (
            <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
          ) : appointment ? (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">
                  {appointment.doctor?.name || "Specialist"}
                </span>
                <div className="flex items-center gap-1.5">
                  <AppointmentStatusBadge status={appointment.status} />
                  <PaymentStatusBadge status={appointment.paymentStatus} />
                </div>
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <CalendarClock className="size-3.5 text-teal-600" />
                {formatDate(appointment.date)} at {appointment.slotTime} &middot;
                ৳{appointment.consultationFee.toLocaleString()}
              </p>
            </div>
          ) : null}

          {appointment &&
          appointment.status === "Pending" &&
          appointment.paymentStatus !== "Paid" ? (
            <GatewaySelector
              value={gateway}
              onChange={setGateway}
              disabled={retrying}
              compact
            />
          ) : null}

          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {appointment &&
            appointment.status === "Pending" &&
            appointment.paymentStatus !== "Paid" ? (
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

            <Link href={doctorUrl}>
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
