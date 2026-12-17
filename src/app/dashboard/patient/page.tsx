"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CalendarClock,
  CalendarX2,
  Clock,
  CreditCard,
  Stethoscope,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import {
  AppointmentStatusBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { DoctorAvatar } from "@/components/doctors/DoctorAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { ApiError, appointmentApi, paymentApi } from "@/lib/api";
import type { Appointment, Transaction } from "@/types/auth";

export default function PatientOverviewPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      setIsLoading(true);
      try {
        const [appointmentsRes, paymentsRes] = await Promise.all([
          appointmentApi.mine({ page: 1, pageSize: 20 }),
          paymentApi.mine(),
        ]);

        if (active) {
          setAppointments(appointmentsRes.data);
          setTransactions(paymentsRes.transactions);
        }
      } catch (error) {
        if (active) {
          const message =
            error instanceof ApiError
              ? error.message
              : "Failed to load your dashboard data.";
          toast.error(message);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const upcoming = appointments.filter(
      (a) => a.status === "Pending" || a.status === "Confirmed"
    );
    const completedCount = appointments.filter(
      (a) => a.status === "Completed"
    ).length;
    const cancelledCount = appointments.filter(
      (a) => a.status === "Cancelled"
    ).length;
    const totalSpent = transactions
      .filter((tx) => tx.status === "Paid")
      .reduce((sum, tx) => sum + tx.amount, 0);

    const nextAppointment = [...upcoming].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    )[0];

    return {
      upcomingCount: upcoming.length,
      completedCount,
      cancelledCount,
      totalSpent,
      nextAppointment: nextAppointment ?? null,
    };
  }, [appointments, transactions]);

  const metricCards = [
    {
      label: "Upcoming Appointments",
      value: String(stats.upcomingCount),
      icon: CalendarClock,
      accent: "bg-teal-50 text-teal-700",
    },
    {
      label: "Completed Appointments",
      value: String(stats.completedCount),
      icon: CalendarCheck,
      accent: "bg-sky-50 text-sky-700",
    },
    {
      label: "Total Spent",
      value: `৳${stats.totalSpent.toLocaleString()}`,
      icon: Wallet,
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Cancelled Appointments",
      value: String(stats.cancelledCount),
      icon: CalendarX2,
      accent: "bg-slate-100 text-slate-600",
    },
  ];

  const recentPayments = transactions.slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Patient Overview
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {user?.name || "Patient"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your upcoming specialist visits, appointment history, and
            payments.
          </p>
        </div>

        <Link href="/doctors">
          <Button type="button" className="gap-2">
            <Stethoscope className="size-4" />
            Find a Specialist
          </Button>
        </Link>
      </div>

      {/* 4 real metric cards */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="h-4 w-28 rounded bg-slate-200" />
              <div className="mt-4 h-7 w-16 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metricCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.label} className="border-slate-200 bg-white shadow-xs">
                <CardContent className="flex items-start justify-between gap-3 pt-5">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {card.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                      {card.value}
                    </p>
                  </div>
                  <span
                    className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${card.accent}`}
                  >
                    <Icon className="size-5" />
                  </span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Next upcoming appointment + recent payments */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="border-slate-200 bg-white shadow-xs lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">
              Next Upcoming Appointment
            </CardTitle>
            <Link
              href="/dashboard/patient/appointments"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              View all
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="h-36 animate-pulse rounded-xl bg-slate-100" />
            ) : stats.nextAppointment ? (
              <div className="rounded-xl border border-teal-100 bg-teal-50/40 p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-3.5">
                    <DoctorAvatar
                      name={stats.nextAppointment.doctor?.name || "Specialist"}
                      src={stats.nextAppointment.doctor?.profileImage}
                      size="md"
                    />
                    <div className="space-y-1">
                      <p className="text-base font-semibold text-slate-900">
                        {stats.nextAppointment.doctor?.name ||
                          "Assigned Specialist"}
                      </p>
                      {stats.nextAppointment.doctor?.department ? (
                        <p className="text-sm font-medium text-teal-700">
                          {stats.nextAppointment.doctor.department}
                        </p>
                      ) : null}
                      {stats.nextAppointment.doctor?.clinic ? (
                        <p className="flex items-center gap-1.5 text-xs text-slate-600">
                          <Building2 className="size-3.5 text-teal-600" />
                          {stats.nextAppointment.doctor.clinic}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <AppointmentStatusBadge
                      status={stats.nextAppointment.status}
                    />
                    <PaymentStatusBadge
                      status={stats.nextAppointment.paymentStatus}
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-teal-100 pt-3.5 text-sm text-slate-700">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <CalendarClock className="size-4 text-teal-600" />
                      {formatDate(stats.nextAppointment.date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Clock className="size-4 text-teal-600" />
                      {stats.nextAppointment.slotTime}
                    </span>
                  </div>

                  <span className="font-semibold text-teal-800">
                    ৳{stats.nextAppointment.consultationFee.toLocaleString()}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center">
                <Stethoscope className="size-8 text-teal-600" />
                <p className="max-w-sm text-sm text-slate-600">
                  You have no appointments yet — find a specialist to book your
                  first consultation.
                </p>
                <Link href="/doctors">
                  <Button type="button" size="sm" className="gap-1.5">
                    Browse All Doctors
                    <ArrowRight className="size-3.5" />
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-xs lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">
              Recent Payments
            </CardTitle>
            <Link
              href="/dashboard/patient/payments"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              History
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
              </div>
            ) : recentPayments.length > 0 ? (
              <div className="space-y-3">
                {recentPayments.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-medium text-slate-800">
                        {tx.transactionId}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatDate(tx.date)} &middot; {tx.method}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-sm font-semibold text-slate-900">
                        ৳{tx.amount.toLocaleString()}
                      </span>
                      <PaymentStatusBadge status={tx.status} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center">
                <CreditCard className="size-7 text-slate-400" />
                <p className="text-sm text-slate-600">
                  No payments yet — your payment history will appear here after
                  your first booking.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
