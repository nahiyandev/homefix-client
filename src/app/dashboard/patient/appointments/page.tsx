"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  Clock,
  CreditCard,
  Download,
  Loader2,
  Stethoscope,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  AppointmentStatusBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { DoctorAvatar } from "@/components/doctors/DoctorAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ApiError, appointmentApi, paymentApi } from "@/lib/api";
import type { Appointment } from "@/types/auth";

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<
    string | null
  >(null);

  useEffect(() => {
    let active = true;

    const loadAppointments = async () => {
      setIsLoading(true);
      try {
        const res = await appointmentApi.mine();
        if (active) {
          setAppointments(res.appointments);
        }
      } catch (error) {
        if (active) {
          const message =
            error instanceof ApiError
              ? error.message
              : "Failed to load your appointments.";
          toast.error(message);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadAppointments();

    return () => {
      active = false;
    };
  }, []);

  const { upcoming, history } = useMemo(() => {
    return {
      upcoming: appointments.filter(
        (a) => a.status === "Pending" || a.status === "Confirmed"
      ),
      history: appointments.filter(
        (a) => a.status === "Completed" || a.status === "Cancelled"
      ),
    };
  }, [appointments]);

  const handleCancel = async (appointmentId: string) => {
    setCancellingId(appointmentId);
    try {
      const res = await appointmentApi.cancel(appointmentId);
      setAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId ? res.appointment : item
        )
      );
      toast.success("Appointment cancelled successfully.");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to cancel this appointment.";
      toast.error(message);
    } finally {
      setCancellingId(null);
    }
  };

  const handlePayNow = async (appointmentId: string) => {
    setPayingId(appointmentId);
    try {
      const payment = await paymentApi.initiate(appointmentId);
      window.location.href = payment.gatewayUrl;
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Unable to start payment session."
      );
      setPayingId(null);
    }
  };

  const handleDownloadInvoice = async (appointmentId: string) => {
    setDownloadingInvoiceId(appointmentId);
    try {
      await paymentApi.downloadInvoice(appointmentId);
      toast.success("Invoice PDF downloaded.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Unable to download invoice PDF."
      );
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  const renderAppointmentCard = (appointment: Appointment, canCancel: boolean) => {
    const isCancelling = cancellingId === appointment.id;
    const isPaying = payingId === appointment.id;
    const isDownloading = downloadingInvoiceId === appointment.id;
    const canPay =
      appointment.status === "Pending" && appointment.paymentStatus !== "Paid";
    const canDownloadInvoice = appointment.paymentStatus === "Paid";

    return (
      <Card
        key={appointment.id}
        className="border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-sm"
      >
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <DoctorAvatar
              name={appointment.doctor?.name || "Specialist"}
              src={appointment.doctor?.profileImage}
              size="md"
            />

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-slate-900">
                  {appointment.doctor?.name || "Assigned Specialist"}
                </h3>
                <AppointmentStatusBadge status={appointment.status} />
                <PaymentStatusBadge status={appointment.paymentStatus} />
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                {appointment.doctor?.department ? (
                  <span className="font-medium text-teal-700">
                    {appointment.doctor.department}
                  </span>
                ) : null}
                {appointment.doctor?.clinic ? (
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Building2 className="size-3.5 text-teal-600" />
                    {appointment.doctor.clinic}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="size-3.5 text-teal-600" />
                  {formatDate(appointment.date)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-teal-600" />
                  {appointment.slotTime}
                </span>
                <span className="font-semibold text-teal-800">
                  ৳{appointment.consultationFee.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {canCancel || canPay || canDownloadInvoice ? (
            <div className="flex flex-wrap shrink-0 items-center gap-2 sm:self-center">
              {canDownloadInvoice ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isDownloading}
                  onClick={() => handleDownloadInvoice(appointment.id)}
                  className="gap-1.5"
                >
                  {isDownloading ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Invoice...
                    </>
                  ) : (
                    <>
                      <Download className="size-3.5 text-teal-600" />
                      Download Invoice
                    </>
                  )}
                </Button>
              ) : null}

              {canPay ? (
                <Button
                  type="button"
                  size="sm"
                  disabled={isPaying || isCancelling}
                  onClick={() => handlePayNow(appointment.id)}
                  className="gap-1.5"
                >
                  {isPaying ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Redirecting...
                    </>
                  ) : (
                    <>
                      <CreditCard className="size-3.5" />
                      Pay Now
                    </>
                  )}
                </Button>
              ) : null}

              {canCancel ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isCancelling || isPaying}
                  onClick={() => handleCancel(appointment.id)}
                  className="gap-1.5 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                >
                  {isCancelling ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Cancelling...
                    </>
                  ) : (
                    <>
                      <XCircle className="size-3.5" />
                      Cancel
                    </>
                  )}
                </Button>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Patient Schedule
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Appointments
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            View your upcoming consultations and past appointment history.
          </p>
        </div>

        <Link href="/doctors">
          <Button type="button" variant="outline" className="gap-2">
            <Stethoscope className="size-4 text-teal-600" />
            Find Specialists
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : appointments.length === 0 ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <Stethoscope className="size-9 text-teal-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              No appointments yet
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              You have no appointments yet — find a specialist to book your
              first consultation.
            </p>
            <Link href="/doctors" className="mt-2">
              <Button type="button" className="gap-2">
                Browse Specialists
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Upcoming section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Upcoming Appointments ({upcoming.length})
              </h2>
            </div>

            {upcoming.length > 0 ? (
              <div className="space-y-3">
                {upcoming.map((item) => renderAppointmentCard(item, true))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white px-6 py-8 text-center text-sm text-slate-600">
                You have no upcoming appointments right now.
              </div>
            )}
          </section>

          {/* Completed & Cancelled history */}
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">
              Completed &amp; Cancelled History ({history.length})
            </h2>

            {history.length > 0 ? (
              <div className="space-y-3">
                {history.map((item) => renderAppointmentCard(item, false))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white px-6 py-8 text-center text-sm text-slate-600">
                No completed or cancelled appointments yet.
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
