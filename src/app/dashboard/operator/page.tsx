"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import {
  AppointmentStatusBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { ApiError, operatorApi, slotApi } from "@/lib/api";
import type {
  DoctorAppointment,
  OperatorAnalytics,
  Slot,
} from "@/types/auth";

const getLocalTodayIso = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function OperatorOverviewPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<OperatorAnalytics | null>(null);
  const [todayAppointments, setTodayAppointments] = useState<
    DoctorAppointment[]
  >([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadOverview = async () => {
      setIsLoading(true);
      try {
        const today = getLocalTodayIso();
        const [analyticsRes, todayApptRes, slotsRes] = await Promise.all([
          operatorApi.analytics(),
          operatorApi.appointments({ date: today, page: 1, pageSize: 20 }),
          slotApi.mine(),
        ]);

        if (active) {
          setAnalytics(analyticsRes.analytics);
          setTodayAppointments(todayApptRes.data);
          setSlots(slotsRes.slots);
        }
      } catch (error) {
        if (active) {
          const message =
            error instanceof ApiError
              ? error.message
              : "Failed to load operator overview.";
          toast.error(message);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadOverview();

    return () => {
      active = false;
    };
  }, []);

  const upcomingSlots = useMemo(() => {
    const todayIso = getLocalTodayIso();
    return slots
      .filter((slot) => slot.date.slice(0, 10) >= todayIso)
      .slice(0, 3);
  }, [slots]);

  const handleQuickStatus = async (
    appointmentId: string,
    nextStatus: "Confirmed" | "Completed"
  ) => {
    setUpdatingId(appointmentId);
    try {
      const [updatedRes, analyticsRes] = await Promise.all([
        operatorApi.updateAppointmentStatus(appointmentId, nextStatus),
        operatorApi.analytics(),
      ]);

      setTodayAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId ? updatedRes.appointment : item
        )
      );
      setAnalytics(analyticsRes.analytics);
      toast.success(`Appointment marked as ${nextStatus}.`);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Failed to update appointment status.";
      toast.error(message);
    } finally {
      setUpdatingId(null);
    }
  };

  const metricCards = [
    {
      label: "Total Appointments",
      value: String(analytics?.totalAppointments ?? 0),
      icon: CalendarClock,
      accent: "bg-teal-50 text-teal-700",
    },
    {
      label: "Completed Consultations",
      value: String(analytics?.completedCount ?? 0),
      icon: CalendarCheck,
      accent: "bg-sky-50 text-sky-700",
    },
    {
      label: "Total Revenue",
      value: `৳${(analytics?.totalRevenue ?? 0).toLocaleString()}`,
      icon: Wallet,
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Average Rating",
      value:
        analytics &&
        analytics.reviewCount > 0 &&
        analytics.averageRating !== null
          ? analytics.averageRating.toFixed(1)
          : "No ratings yet",
      icon: Star,
      accent: "bg-amber-50 text-amber-700",
    },
    {
      label: "Total Patients",
      value: String(analytics?.totalPatients ?? 0),
      icon: Users,
      accent: "bg-indigo-50 text-indigo-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Doctor / Operator Overview
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome, {user?.name || "Doctor"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor today&apos;s consultations, upcoming availability slots, and
            live practice metrics.
          </p>
        </div>

        <Link href="/dashboard/operator/slots">
          <Button type="button" className="gap-2">
            <Plus className="size-4" />
            Manage Slots
          </Button>
        </Link>
      </div>

      {/* 5 real metric cards */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="h-4 w-24 rounded bg-slate-200" />
              <div className="mt-4 h-7 w-14 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {metricCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card
                key={card.label}
                className="border-slate-200 bg-white shadow-xs"
              >
                <CardContent className="flex items-start justify-between gap-2 pt-5">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {card.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                      {card.value}
                    </p>
                  </div>
                  <span
                    className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${card.accent}`}
                  >
                    <Icon className="size-4" />
                  </span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Today's appointments & Next 3 upcoming slots */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="border-slate-200 bg-white shadow-xs lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">
              Today&apos;s Appointments
            </CardTitle>
            <Link
              href="/dashboard/operator/patients"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              Full queue
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
              </div>
            ) : todayAppointments.length === 0 ? (
              <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center">
                <CalendarClock className="size-7 text-slate-400" />
                <p className="text-sm font-medium text-slate-700">
                  No appointments today
                </p>
                <p className="text-xs text-slate-500">
                  Check the Patient Queue for upcoming appointments on other
                  dates.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayAppointments.map((appt) => {
                  const isBusy = updatingId === appt.id;
                  return (
                    <div
                      key={appt.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-slate-900">
                            {appt.patient?.name || "Patient"}
                          </p>
                          <AppointmentStatusBadge status={appt.status} />
                          <PaymentStatusBadge status={appt.paymentStatus} />
                        </div>
                        <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                          <Clock className="size-3.5 text-teal-600" />
                          {appt.slotTime}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {appt.status === "Pending" ? (
                          <Button
                            type="button"
                            size="sm"
                            disabled={isBusy}
                            onClick={() =>
                              handleQuickStatus(appt.id, "Confirmed")
                            }
                            className="gap-1.5"
                          >
                            {isBusy ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="size-3.5" />
                            )}
                            Confirm
                          </Button>
                        ) : null}

                        {appt.status === "Confirmed" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() =>
                              handleQuickStatus(appt.id, "Completed")
                            }
                            className="gap-1.5 border-teal-200 text-teal-800 hover:bg-teal-50"
                          >
                            {isBusy ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="size-3.5" />
                            )}
                            Complete
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-xs lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">
              Next Upcoming Slots
            </CardTitle>
            <Link
              href="/dashboard/operator/slots"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              All slots
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
              </div>
            ) : upcomingSlots.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center">
                <Clock className="size-7 text-slate-400" />
                <p className="text-sm text-slate-600">
                  No slots yet — create your first slot.
                </p>
                <Link href="/dashboard/operator/slots">
                  <Button type="button" size="sm" variant="outline">
                    Create Slot
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingSlots.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-slate-900">
                        {formatDate(slot.date)}
                      </p>
                      <p className="text-xs text-slate-600">
                        {slot.startTime} – {slot.endTime} &middot; {slot.mode}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-sm font-semibold text-teal-800">
                        ৳{slot.fee.toLocaleString()}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                          slot.isBooked
                            ? "border-amber-200 bg-amber-50 text-amber-800"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800"
                        }`}
                      >
                        {slot.isBooked ? "Booked" : "Available"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
