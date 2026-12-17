"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldCheck,
  Stethoscope,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/components/dashboard/StatusBadge";
import { DoctorAvatar } from "@/components/doctors/DoctorAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError, adminApi } from "@/lib/api";
import type { AdminAnalytics, PendingDoctor } from "@/types/auth";

export default function AdminOverviewPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [pendingDoctors, setPendingDoctors] = useState<PendingDoctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [busyDoctorId, setBusyDoctorId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    let active = true;

    const loadOverview = async () => {
      setIsLoading(true);
      try {
        const [analyticsRes, pendingRes] = await Promise.all([
          adminApi.analytics(),
          adminApi.pendingDoctors({ page: 1, pageSize: 5 }),
        ]);
        if (active) {
          setAnalytics(analyticsRes.analytics);
          setPendingDoctors(pendingRes.data);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load admin overview."
          );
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

  const handleVerifyAction = async (
    doctor: PendingDoctor,
    verified: boolean,
    reason?: string
  ) => {
    setBusyDoctorId(doctor.id);
    try {
      await adminApi.verifyDoctor(doctor.id, {
        verified,
        ...(reason?.trim() ? { reason: reason.trim() } : {}),
      });

      const analyticsRes = await adminApi.analytics();
      setAnalytics(analyticsRes.analytics);
      setPendingDoctors((prev) => prev.filter((item) => item.id !== doctor.id));
      setRejectingId(null);
      setRejectReason("");

      toast.success(
        verified
          ? `${doctor.name} has been verified.`
          : `${doctor.name}'s verification was rejected.`
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to update verification status."
      );
    } finally {
      setBusyDoctorId(null);
    }
  };

  const metricCards = [
    {
      label: "Total Users",
      value: String(analytics?.totalUsers ?? 0),
      note: analytics
        ? `${analytics.usersByRole.patient} patients · ${analytics.usersByRole.operator} doctors · ${analytics.usersByRole.admin} admins`
        : "",
      icon: Users,
      accent: "bg-teal-50 text-teal-700",
    },
    {
      label: "Total Doctors (Verified)",
      value: String(analytics?.totalVerifiedDoctors ?? 0),
      note: "Visible in the public directory",
      icon: BadgeCheck,
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Pending Verifications",
      value: String(analytics?.pendingVerifications ?? 0),
      note: "Awaiting admin review",
      icon: Clock,
      accent: "bg-amber-50 text-amber-700",
    },
    {
      label: "Total Appointments",
      value: String(analytics?.totalAppointments ?? 0),
      note: "All statuses platform-wide",
      icon: CalendarCheck,
      accent: "bg-sky-50 text-sky-700",
    },
    {
      label: "Active Appointments",
      value: String(analytics?.activeAppointments ?? 0),
      note: "Pending + Confirmed visits",
      icon: CalendarClock,
      accent: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Total Revenue",
      value: `৳${(analytics?.totalRevenue ?? 0).toLocaleString()}`,
      note: "Completed & Paid consultations",
      icon: Wallet,
      accent: "bg-emerald-50 text-emerald-700",
    },
  ];

  const recentPending = pendingDoctors.slice(0, 5);
  const topSpecialties = analytics?.topSpecialties ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Platform Administration
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Global platform metrics, top medical specialties, and specialist
            verification queue.
          </p>
        </div>

        <Link href="/dashboard/admin/verification">
          <Button type="button" className="gap-2">
            <ShieldCheck className="size-4" />
            Verification Queue ({analytics?.pendingVerifications ?? 0})
          </Button>
        </Link>
      </div>

      {/* 6 global metric cards */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {metricCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card
                key={card.label}
                className="border-slate-200 bg-white shadow-xs"
              >
                <CardContent className="flex items-start justify-between gap-3 pt-5">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {card.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                      {card.value}
                    </p>
                    {card.note ? (
                      <p className="mt-1 text-[11px] text-slate-500">
                        {card.note}
                      </p>
                    ) : null}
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

      {/* Top specialties + recent pending verifications */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="border-slate-200 bg-white shadow-xs lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Activity className="size-4 text-teal-600" />
              Top Specialties
            </CardTitle>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
              </div>
            ) : topSpecialties.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center text-sm text-slate-500">
                No appointment specialty data yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {topSpecialties.map((item, idx) => (
                  <div
                    key={item.department}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex size-6 items-center justify-center rounded-full bg-teal-100 text-xs font-semibold text-teal-800">
                        {idx + 1}
                      </span>
                      <span className="font-medium text-slate-900">
                        {item.department}
                      </span>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-teal-800 shadow-2xs">
                      {item.count}{" "}
                      {item.count === 1 ? "appointment" : "appointments"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-xs lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">
              Recent Pending Verifications
            </CardTitle>
            <Link
              href="/dashboard/admin/verification"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              Open queue
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
              </div>
            ) : recentPending.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center">
                <Stethoscope className="size-7 text-teal-600" />
                <p className="text-sm font-medium text-slate-800">
                  All caught up — no pending verifications
                </p>
                <p className="text-xs text-slate-500">
                  New doctor applications will appear here for review.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentPending.map((doctor) => {
                  const isBusy = busyDoctorId === doctor.id;
                  const isRejecting = rejectingId === doctor.id;

                  return (
                    <div
                      key={doctor.id}
                      className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3">
                          <DoctorAvatar
                            name={doctor.name}
                            src={doctor.profileImage}
                            size="md"
                          />
                          <div className="space-y-0.5">
                            <p className="text-sm font-semibold text-slate-900">
                              {doctor.name}
                            </p>
                            <p className="text-xs text-teal-700">
                              {doctor.department || "General"} &middot;{" "}
                              {doctor.location || "Bangladesh"}
                            </p>
                            <p className="text-xs text-slate-500">
                              License: {doctor.licenseNumber || "Not provided"}{" "}
                              &middot; Applied {formatDate(doctor.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleVerifyAction(doctor, true)}
                            className="gap-1"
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
                                setRejectingId(doctor.id);
                                setRejectReason("");
                              }
                            }}
                            className="gap-1 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <XCircle className="size-3.5" />
                            Reject
                          </Button>
                        </div>
                      </div>

                      {isRejecting ? (
                        <div className="flex flex-col gap-2 border-t border-slate-200 pt-3 sm:flex-row">
                          <Input
                            placeholder="Reason for rejection (e.g. invalid BMDC license)"
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            disabled={isBusy}
                            className="bg-white"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            disabled={isBusy}
                            onClick={() =>
                              handleVerifyAction(doctor, false, rejectReason)
                            }
                          >
                            Confirm Reject
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
