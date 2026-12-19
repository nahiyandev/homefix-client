"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  ShieldCheck,
  Stethoscope,
  UserPlus,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeletons";
import { MiniBarChart } from "@/components/dashboard/MiniBarChart";
import { formatDate } from "@/components/dashboard/StatusBadge";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { DoctorAvatar } from "@/components/doctors/DoctorAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { ApiError, adminApi } from "@/lib/api";
import type {
  AdminAnalytics,
  AdminAppointment,
  AdminTransaction,
  AuthUser,
  PendingDoctor,
} from "@/types/auth";

interface ActivityEntry {
  id: string;
  kind: "user" | "booking" | "payment";
  title: string;
  detail: string;
  timestamp: string;
  href: string;
}

const formatDateTimeShort = (iso: string): string => {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [pendingDoctors, setPendingDoctors] = useState<PendingDoctor[]>([]);
  const [recentUsers, setRecentUsers] = useState<AuthUser[]>([]);
  const [recentBookings, setRecentBookings] = useState<AdminAppointment[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<
    AdminTransaction[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  const [busyDoctorId, setBusyDoctorId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    let active = true;

    const loadOverview = async () => {
      setIsLoading(true);
      try {
        const [analyticsRes, pendingRes, usersRes, bookingsRes, txRes] =
          await Promise.all([
            adminApi.analytics(),
            adminApi.pendingDoctors({ page: 1, pageSize: 6 }),
            adminApi.users({ page: 1, pageSize: 5 }),
            adminApi.appointments({ page: 1, pageSize: 5 }),
            adminApi.transactions({ page: 1, pageSize: 5 }),
          ]);

        if (active) {
          setAnalytics(analyticsRes.analytics);
          setPendingDoctors(pendingRes.data);
          setRecentUsers(usersRes.data);
          setRecentBookings(bookingsRes.data);
          setRecentTransactions(txRes.data);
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

  const activityFeed = useMemo<ActivityEntry[]>(() => {
    const items: ActivityEntry[] = [
      ...recentUsers.map((u) => ({
        id: `user-${u.id}`,
        kind: "user" as const,
        title: `New ${u.role === "operator" ? "doctor" : u.role} registered`,
        detail: `${u.name} (${u.email})`,
        timestamp: u.createdAt,
        href: "/dashboard/admin/users",
      })),
      ...recentBookings.map((b) => ({
        id: `booking-${b.id}`,
        kind: "booking" as const,
        title: `Appointment ${b.status.toLowerCase()}`,
        detail: `${b.patient?.name || "Patient"} with ${b.doctor?.name || "Specialist"} · ৳${b.consultationFee.toLocaleString()}`,
        timestamp: b.createdAt,
        href: "/dashboard/admin/bookings",
      })),
      ...recentTransactions.map((tx) => ({
        id: `tx-${tx.id}`,
        kind: "payment" as const,
        title: `Payment ${tx.status.toLowerCase()} (${tx.method})`,
        detail: `${tx.patientName} · ৳${tx.amount.toLocaleString()}`,
        timestamp: tx.createdAt || tx.date,
        href: "/dashboard/admin/transactions",
      })),
    ];

    return items
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
      .slice(0, 8);
  }, [recentUsers, recentBookings, recentTransactions]);

  if (isLoading) {
    return <DashboardSkeleton metricCount={6} />;
  }

  const totalDoctors =
    analytics?.totalDoctors ?? analytics?.usersByRole.operator ?? 0;
  const verifiedDoctors = analytics?.totalVerifiedDoctors ?? 0;
  const verificationPct =
    totalDoctors > 0
      ? Math.min(100, Math.round((verifiedDoctors / totalDoctors) * 100))
      : 0;

  const pendingVerifications = analytics?.pendingVerifications ?? 0;
  const unpaidAppointments = analytics?.unpaidAppointments ?? 0;

  const specialtyDoctorBars = analytics?.specialtiesByDoctorCount ?? [];
  const topSpecialties = analytics?.topSpecialties ?? [];
  const maxSpecialtyCount = Math.max(
    ...(specialtyDoctorBars.length > 0
      ? specialtyDoctorBars.map((s) => s.doctorCount)
      : topSpecialties.map((s) => s.count)),
    1
  );

  const metricCards = [
    {
      label: "Total Users",
      value: String(analytics?.totalUsers ?? 0),
      note: analytics
        ? `${analytics.usersByRole.patient} patients · ${analytics.usersByRole.operator} doctors · ${analytics.usersByRole.admin} admins`
        : "",
      icon: Users,
    },
    {
      label: "Verified Doctors",
      value: String(verifiedDoctors),
      note: `Out of ${totalDoctors} registered doctor${totalDoctors === 1 ? "" : "s"}`,
      icon: BadgeCheck,
    },
    {
      label: "Pending Verifications",
      value: String(pendingVerifications),
      note: "Awaiting admin review",
      icon: Clock,
    },
    {
      label: "Total Appointments",
      value: String(analytics?.totalAppointments ?? 0),
      note: "All statuses platform-wide",
      icon: CalendarCheck,
    },
    {
      label: "Active Appointments",
      value: String(analytics?.activeAppointments ?? 0),
      note: "Pending + Confirmed visits",
      icon: CalendarClock,
    },
    {
      label: "Total Revenue",
      value: `৳${(analytics?.totalRevenue ?? 0).toLocaleString()}`,
      note:
        typeof analytics?.completedRevenue === "number"
          ? `৳${analytics.completedRevenue.toLocaleString()} from completed consultations`
          : "All paid platform transactions",
      icon: Wallet,
    },
  ];

  const recentPending = pendingDoctors.slice(0, 6);
  const dailySeries = analytics?.dailySeries30d ?? [];

  return (
    <div className="space-y-6">
      <WelcomeBanner
        role="admin"
        portalLabel="Admin Console"
        userName={user?.name || "Administrator"}
        subtitle="Oversee doctor verification, live revenue trends, platform alerts, and activity."
        actions={
          <Link href="/dashboard/admin/verification">
            <Button
              type="button"
              className="gap-2 bg-amber-600 text-white hover:bg-amber-700"
            >
              <ShieldCheck className="size-4" />
              Verification Queue ({pendingVerifications})
            </Button>
          </Link>
        }
      />

      {/* Part C.4 — Platform Alerts (Real Counts Only) */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-amber-900 uppercase">
            <AlertTriangle className="size-4 text-amber-600" />
            Platform Alerts
          </div>

          {pendingVerifications === 0 && unpaidAppointments === 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="size-3.5" />
              All clear — no pending verifications or unpaid bookings
            </span>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              {pendingVerifications > 0 ? (
                <Link
                  href="/dashboard/admin/verification"
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white px-3 py-1 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-50"
                >
                  <Clock className="size-3.5 text-amber-600" />
                  {pendingVerifications} doctor
                  {pendingVerifications === 1 ? "" : "s"} awaiting verification
                  <ArrowRight className="size-3" />
                </Link>
              ) : null}

              {unpaidAppointments > 0 ? (
                <Link
                  href="/dashboard/admin/bookings"
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white px-3 py-1 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-50"
                >
                  <CreditCard className="size-3.5 text-amber-600" />
                  {unpaidAppointments} unpaid pending appointment
                  {unpaidAppointments === 1 ? "" : "s"}
                  <ArrowRight className="size-3" />
                </Link>
              ) : null}
            </div>
          )}
        </div>
      </section>

      {/* Part E & F — 6 Amber-Gradient Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.label}
              className="rounded-2xl border-amber-200 bg-linear-to-br from-amber-50 via-white to-amber-100/70 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <CardContent className="flex items-start justify-between gap-3 pt-5">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-600">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                  {card.note ? (
                    <p className="mt-1 truncate text-[11px] text-slate-500">
                      {card.note}
                    </p>
                  ) : null}
                </div>
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Icon className="size-5" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Part F.3 — Verification Progress Bar */}
      <section className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Doctor Verification Progress
            </h2>
            <p className="text-xs text-slate-500">
              {verifiedDoctors} of {totalDoctors} doctor account
              {totalDoctors === 1 ? "" : "s"} verified for the public directory
            </p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-0.5 text-xs font-bold text-amber-800">
            {verificationPct}%
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            style={{ width: `${verificationPct}%` }}
            className="h-full rounded-full bg-amber-500 transition-all duration-300"
          />
        </div>
      </section>

      {/* Part C.2 & D.1 — Revenue & Bookings 30D Chart */}
      <MiniBarChart
        title="Platform Revenue & Bookings"
        subtitle="Real daily totals from paid transactions and appointments"
        data={dailySeries}
        tone="amber"
        defaultMetric="revenue"
        defaultRange={30}
        emptyMessage="No transactions or bookings recorded in this period."
      />

      {/* Part C.1 Pending Verification Queue + Part C.3 Top Specialties */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <ShieldCheck className="size-4 text-amber-600" />
              Pending Verification Queue
            </CardTitle>
            <Link
              href="/dashboard/admin/verification"
              className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800"
            >
              Open full queue
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>

          <CardContent>
            {recentPending.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center">
                <Stethoscope className="size-7 text-amber-600" />
                <p className="text-sm font-medium text-slate-800">
                  All caught up — no pending verifications
                </p>
                <p className="text-xs text-slate-500">
                  New doctor applications will appear here for immediate review.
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
                            <p className="text-xs font-medium text-amber-700">
                              {doctor.department || "General"} &middot;{" "}
                              {doctor.location || "Location pending"}
                            </p>
                            <p className="text-xs text-slate-500">
                              License: {doctor.licenseNumber || "Not provided"}{" "}
                              &middot; Applied {formatDate(doctor.createdAt)}
                            </p>
                            {doctor.licenseDocumentUrl ? (
                              <div className="pt-1">
                                <a
                                  href={doctor.licenseDocumentUrl}
                                  download={
                                    doctor.licenseDocumentUrl.startsWith(
                                      "data:"
                                    )
                                      ? doctor.licenseDocumentUrl.startsWith(
                                          "data:application/pdf"
                                        )
                                        ? `license-${doctor.id}.pdf`
                                        : `license-${doctor.id}.png`
                                      : undefined
                                  }
                                  target={
                                    doctor.licenseDocumentUrl.startsWith(
                                      "data:"
                                    )
                                      ? undefined
                                      : "_blank"
                                  }
                                  rel={
                                    doctor.licenseDocumentUrl.startsWith(
                                      "data:"
                                    )
                                      ? undefined
                                      : "noopener noreferrer"
                                  }
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
                                >
                                  {doctor.licenseDocumentUrl
                                    .toLowerCase()
                                    .startsWith("data:application/pdf") ||
                                  /\.pdf($|[?#])/i.test(
                                    doctor.licenseDocumentUrl
                                  )
                                    ? "Download License PDF"
                                    : "View License Document"}
                                </a>
                              </div>
                            ) : (
                              <p className="text-[11px] text-slate-400">
                                License document: Not provided
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => void handleVerifyAction(doctor, true)}
                            className="gap-1 bg-amber-600 text-white hover:bg-amber-700"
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
                            placeholder="..."
                            aria-label="Rejection reason"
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
                              void handleVerifyAction(
                                doctor,
                                false,
                                rejectReason
                              )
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

        {/* Part C.3 — Top Specialties with Horizontal Bars */}
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Stethoscope className="size-4 text-amber-600" />
              Top Specialties
            </CardTitle>
          </CardHeader>

          <CardContent>
            {specialtyDoctorBars.length > 0 ? (
              <div className="space-y-3.5">
                {specialtyDoctorBars.map((item) => {
                  const pct = Math.max(
                    10,
                    Math.round((item.doctorCount / maxSpecialtyCount) * 100)
                  );
                  return (
                    <div key={item.department} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-semibold text-slate-800">
                          {item.department}
                        </span>
                        <span className="shrink-0 font-semibold text-amber-800">
                          {item.doctorCount}{" "}
                          {item.doctorCount === 1 ? "doctor" : "doctors"}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-amber-500 transition-all duration-300"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : topSpecialties.length > 0 ? (
              <div className="space-y-3.5">
                {topSpecialties.map((item) => {
                  const pct = Math.max(
                    10,
                    Math.round((item.count / maxSpecialtyCount) * 100)
                  );
                  return (
                    <div key={item.department} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-semibold text-slate-800">
                          {item.department}
                        </span>
                        <span className="shrink-0 font-semibold text-amber-800">
                          {item.count}{" "}
                          {item.count === 1 ? "booking" : "bookings"}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-amber-500 transition-all duration-300"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center text-sm text-slate-500">
                No verified doctor specialty data yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Part D.3 — Recent Platform Activity Feed */}
      <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Activity className="size-4 text-amber-600" />
            Recent Platform Activity
          </CardTitle>
          <Link
            href="/dashboard/admin/bookings"
            className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800"
          >
            All bookings
            <ArrowRight className="size-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {activityFeed.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 px-5 py-8 text-center text-xs text-slate-500">
              No recent platform activity recorded yet.
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {activityFeed.map((entry) => {
                const Icon =
                  entry.kind === "user"
                    ? UserPlus
                    : entry.kind === "payment"
                      ? CreditCard
                      : CalendarCheck;
                const chipClass =
                  entry.kind === "payment"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : entry.kind === "booking"
                      ? "bg-sky-50 text-sky-700 border-sky-200"
                      : "bg-amber-50 text-amber-700 border-amber-200";

                return (
                  <Link
                    key={entry.id}
                    href={entry.href}
                    className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:border-amber-200 hover:bg-amber-50/70"
                  >
                    <span
                      className={`mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border ${chipClass}`}
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {entry.title}
                        </p>
                        <span className="shrink-0 text-[11px] text-slate-500">
                          {formatDateTimeShort(entry.timestamp)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-600">
                        {entry.detail}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
