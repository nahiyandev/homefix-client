"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Building2,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  Play,
  Plus,
  Star,
  Users,
  Video,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeletons";
import { MiniBarChart } from "@/components/dashboard/MiniBarChart";
import {
  AppointmentStatusBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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

const parseTimeToMinutes = (slotTime: string): number => {
  const match = slotTime
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return 0;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3]?.toUpperCase();
  if (period === "PM" && hours < 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
};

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

export default function OperatorOverviewPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<OperatorAnalytics | null>(null);
  const [todayAppointments, setTodayAppointments] = useState<
    DoctorAppointment[]
  >([]);
  const [recentAppointments, setRecentAppointments] = useState<
    DoctorAppointment[]
  >([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [meetEditorId, setMeetEditorId] = useState<string | null>(null);
  const [meetEditorMode, setMeetEditorMode] = useState<"confirm" | "edit">(
    "edit"
  );
  const [meetLinkDraft, setMeetLinkDraft] = useState("");

  useEffect(() => {
    let active = true;

    const loadOverview = async () => {
      setIsLoading(true);
      try {
        const today = getLocalTodayIso();
        const [analyticsRes, todayApptRes, recentApptRes, slotsRes] =
          await Promise.all([
            operatorApi.analytics(),
            operatorApi.appointments({ date: today, page: 1, pageSize: 50 }),
            operatorApi.appointments({ page: 1, pageSize: 8 }),
            slotApi.mine(),
          ]);

        if (active) {
          setAnalytics(analyticsRes.analytics);
          setTodayAppointments(todayApptRes.data);
          setRecentAppointments(recentApptRes.data);
          setSlots(slotsRes.slots);
        }
      } catch (error) {
        if (active) {
          const message =
            error instanceof ApiError
              ? error.message
              : "Failed to load doctor dashboard.";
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

  const sortedTodayAppointments = useMemo(() => {
    return [...todayAppointments].sort(
      (a, b) =>
        parseTimeToMinutes(a.slotTime) - parseTimeToMinutes(b.slotTime)
    );
  }, [todayAppointments]);

  const todayQueue = useMemo(() => {
    return sortedTodayAppointments.filter(
      (appt) =>
        appt.status === "Pending" ||
        appt.status === "Confirmed" ||
        appt.status === "In-Progress"
    );
  }, [sortedTodayAppointments]);

  const todaySlotStats = useMemo(() => {
    const todayIso = getLocalTodayIso();
    const todaySlots = slots.filter(
      (slot) => slot.date.slice(0, 10) === todayIso
    );
    const total = todaySlots.length;
    const booked = todaySlots.filter((s) => s.isBooked).length;
    const free = Math.max(0, total - booked);
    const utilizationPct = total > 0 ? Math.round((booked / total) * 100) : 0;
    return { total, booked, free, utilizationPct };
  }, [slots]);

  const handleQuickStatus = async (
    appointmentId: string,
    nextStatus: "Confirmed" | "In-Progress" | "Completed",
    meetingLink?: string
  ) => {
    setUpdatingId(appointmentId);
    try {
      const [updatedRes, analyticsRes] = await Promise.all([
        operatorApi.updateAppointmentStatus(
          appointmentId,
          nextStatus,
          meetingLink
        ),
        operatorApi.analytics(),
      ]);

      setTodayAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId ? updatedRes.appointment : item
        )
      );
      setRecentAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId ? updatedRes.appointment : item
        )
      );
      setAnalytics(analyticsRes.analytics);
      setMeetEditorId(null);
      setMeetLinkDraft("");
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

  const handleSaveMeetLink = async (appointmentId: string) => {
    const trimmed = meetLinkDraft.trim();
    if (trimmed && !trimmed.startsWith("https://")) {
      toast.error("Please paste a valid HTTPS Google Meet link.");
      return;
    }

    if (meetEditorMode === "confirm") {
      await handleQuickStatus(appointmentId, "Confirmed", trimmed || undefined);
      return;
    }

    setUpdatingId(appointmentId);
    try {
      const updatedRes = await operatorApi.updateAppointmentMeetingLink(
        appointmentId,
        trimmed
      );
      setTodayAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId ? updatedRes.appointment : item
        )
      );
      setRecentAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId ? updatedRes.appointment : item
        )
      );
      setMeetEditorId(null);
      setMeetLinkDraft("");
      toast.success(
        trimmed ? "Google Meet link shared with patient." : "Meeting link cleared."
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to save Google Meet link."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (isLoading) {
    return <DashboardSkeleton metricCount={5} />;
  }

  const metricCards = [
    {
      label: "Total Appointments",
      value: String(analytics?.totalAppointments ?? 0),
      icon: CalendarClock,
    },
    {
      label: "Completed",
      value: String(analytics?.completedCount ?? 0),
      icon: CalendarCheck,
    },
    {
      label: "Total Revenue",
      value: `৳${(analytics?.totalRevenue ?? 0).toLocaleString()}`,
      icon: Wallet,
    },
    {
      label: "Average Rating",
      value:
        analytics &&
        analytics.reviewCount > 0 &&
        analytics.averageRating !== null
          ? `${analytics.averageRating.toFixed(1)} / 5`
          : "No ratings yet",
      icon: Star,
    },
    {
      label: "Total Patients",
      value: String(analytics?.totalPatients ?? 0),
      icon: Users,
    },
  ];

  const weeklyRevenue = analytics?.weeklyRevenue ?? 0;
  const monthlyRevenue =
    analytics?.monthlyPaidRevenue ?? analytics?.monthlyRevenue ?? 0;
  const dailySeries = analytics?.dailySeries30d ?? [];
  const recentReviews = analytics?.recentReviews ?? [];

  return (
    <div className="space-y-6">
      <WelcomeBanner
        role="operator"
        portalLabel="Doctor Portal"
        userName={user?.name || "Doctor"}
        subtitle="Manage today's consultation timeline, open slots, and live practice earnings."
        actions={
          <Link href="/dashboard/operator/slots">
            <Button
              type="button"
              className="gap-2 bg-sky-600 text-white hover:bg-sky-700"
            >
              <Plus className="size-4" />
              Add Slot
            </Button>
          </Link>
        }
      />

      {/* Part E & F — 5 Sky-Gradient Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.label}
              className="rounded-2xl border-sky-200 bg-linear-to-br from-sky-50 via-white to-sky-100/70 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <CardContent className="flex items-start justify-between gap-2 pt-5">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-600">
                    {card.label}
                  </p>
                  <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                </div>
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                  <Icon className="size-4" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Part B.2 & F.3 — Today's Free Slots + Slot Utilization Progress Bar */}
      <section className="rounded-2xl border border-sky-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Today&apos;s Slot Availability
              </h2>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                {todaySlotStats.free} free slot
                {todaySlotStats.free === 1 ? "" : "s"} today
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {todaySlotStats.total > 0
                ? `${todaySlotStats.booked} of ${todaySlotStats.total} slots booked today (${todaySlotStats.utilizationPct}% filled)`
                : "No slots scheduled for today yet — add slots so patients can book."}
            </p>
          </div>

          <Link href="/dashboard/operator/slots">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-1.5 border-sky-200 text-sky-700 hover:bg-sky-50"
            >
              <Plus className="size-3.5" />
              Add Slot
            </Button>
          </Link>
        </div>

        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            style={{ width: `${todaySlotStats.utilizationPct}%` }}
            className="h-full rounded-full bg-sky-600 transition-all duration-300"
          />
        </div>
      </section>

      {/* Part B.1 Today's Schedule Timeline + Part B.4 Patient Queue */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Clock className="size-4 text-sky-600" />
              Today&apos;s Schedule Timeline
            </CardTitle>
            <Link
              href="/dashboard/operator/patients"
              className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800"
            >
              Full queue
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>

          <CardContent>
            {sortedTodayAppointments.length === 0 ? (
              <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center">
                <CalendarClock className="size-7 text-slate-400" />
                <p className="text-sm font-medium text-slate-700">
                  No appointments scheduled for today
                </p>
                <p className="text-xs text-slate-500">
                  Upcoming bookings on other dates remain accessible in Patient
                  Queue.
                </p>
              </div>
            ) : (
              <div className="relative space-y-3 pl-5 before:absolute before:bottom-3 before:left-1.5 before:top-3 before:w-0.5 before:bg-sky-100">
                {sortedTodayAppointments.map((appt) => {
                  const isBusy = updatingId === appt.id;
                  return (
                    <div
                      key={appt.id}
                      className="relative space-y-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-5 top-5 size-3 rounded-full border-2 border-white bg-sky-500 shadow-2xs"
                      />
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700">
                              {appt.slotTime}
                            </span>
                            <p className="text-sm font-semibold text-slate-900">
                              {appt.patient?.name || "Patient"}
                            </p>
                            {appt.consultationMode ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                                {appt.consultationMode === "Online" ? (
                                  <Video className="size-2.5" />
                                ) : null}
                                {appt.consultationMode}
                              </span>
                            ) : null}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <AppointmentStatusBadge status={appt.status} />
                            <PaymentStatusBadge status={appt.paymentStatus} />
                            {appt.contactPhone ? (
                              <span className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                                <Phone className="size-3 text-sky-600" />
                                {appt.contactPhone}
                              </span>
                            ) : null}
                          </div>
                          {appt.reason ? (
                            <p className="text-xs text-slate-600">
                              <strong className="text-slate-800">
                                Reason:
                              </strong>{" "}
                              {appt.reason}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {appt.status === "Pending" ? (
                            <Button
                              type="button"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => {
                                if (appt.consultationMode === "Online") {
                                  setMeetEditorId(appt.id);
                                  setMeetEditorMode("confirm");
                                  setMeetLinkDraft(appt.meetingLink ?? "");
                                } else {
                                  void handleQuickStatus(appt.id, "Confirmed");
                                }
                              }}
                              className="gap-1.5 bg-sky-600 text-white hover:bg-sky-700"
                            >
                              {isBusy ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="size-3.5" />
                              )}
                              Confirm
                            </Button>
                          ) : null}

                          {(appt.status === "Confirmed" ||
                            appt.status === "In-Progress") &&
                          appt.consultationMode === "Online" &&
                          appt.meetingLink ? (
                            <a
                              href={appt.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Button
                                type="button"
                                size="sm"
                                className="gap-1.5 bg-sky-600 text-white hover:bg-sky-700"
                              >
                                <Video className="size-3.5" />
                                Join Google Meet
                                <ExternalLink className="size-3" />
                              </Button>
                            </a>
                          ) : null}

                          {(appt.status === "Confirmed" ||
                            appt.status === "In-Progress") &&
                          appt.consultationMode === "Online" ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => {
                                if (meetEditorId === appt.id) {
                                  setMeetEditorId(null);
                                } else {
                                  setMeetEditorId(appt.id);
                                  setMeetEditorMode("edit");
                                  setMeetLinkDraft(appt.meetingLink ?? "");
                                }
                              }}
                              className="gap-1.5 border-sky-200 text-sky-700 hover:bg-sky-50"
                            >
                              <Video className="size-3.5" />
                              {appt.meetingLink
                                ? "Edit Meet Link"
                                : "Add your Meet link"}
                            </Button>
                          ) : null}

                          {appt.status === "Confirmed" ? (
                            <Button
                              type="button"
                              size="sm"
                              disabled={isBusy}
                              onClick={() =>
                                void handleQuickStatus(appt.id, "In-Progress")
                              }
                              className="gap-1.5 bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                              {isBusy ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Play className="size-3.5" />
                              )}
                              Start Consultation
                            </Button>
                          ) : null}

                          {appt.status === "In-Progress" ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() =>
                                void handleQuickStatus(appt.id, "Completed")
                              }
                              className="gap-1.5 border-sky-200 text-sky-800 hover:bg-sky-50"
                            >
                              {isBusy ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="size-3.5" />
                              )}
                              Mark Completed
                            </Button>
                          ) : null}
                        </div>
                      </div>

                      {(appt.consultationMode === "Offline" ||
                        appt.consultationMode === "In-Person") &&
                      (user?.clinic || user?.location) ? (
                        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 text-xs text-slate-600">
                          {user?.clinic ? (
                            <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                              <Building2 className="size-3.5 text-sky-600" />
                              {user.clinic}
                            </span>
                          ) : null}
                          {user?.location ? (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="size-3.5 text-sky-600" />
                              {user.location}
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      {appt.consultationMode === "Online" &&
                      appt.meetingLink ? (
                        <div className="flex items-center justify-between gap-2 rounded-lg border border-sky-100 bg-white px-3 py-1.5 text-xs">
                          <span className="truncate text-sky-700">
                            {appt.meetingLink}
                          </span>
                          <a
                            href={appt.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 font-semibold text-sky-700 hover:underline"
                          >
                            Open
                            <ExternalLink className="size-3" />
                          </a>
                        </div>
                      ) : null}

                      {meetEditorId === appt.id &&
                      appt.consultationMode === "Online" ? (
                        <div className="flex flex-col gap-2 border-t border-slate-200 pt-2.5 sm:flex-row">
                          <Input
                            type="url"
                            placeholder="..."
                            aria-label="Google Meet link"
                            value={meetLinkDraft}
                            onChange={(e) => setMeetLinkDraft(e.target.value)}
                            disabled={isBusy}
                            className="bg-white"
                          />
                          <Button
                            type="button"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => void handleSaveMeetLink(appt.id)}
                            className="bg-sky-600 text-white hover:bg-sky-700"
                          >
                            {meetEditorMode === "confirm"
                              ? "Confirm & Save"
                              : "Save Link"}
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

        {/* Part B.4 — Today's Patient Queue */}
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Users className="size-4 text-sky-600" />
              Today&apos;s Patient Queue
            </CardTitle>
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
              {todayQueue.length} waiting
            </span>
          </CardHeader>

          <CardContent>
            {todayQueue.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center">
                <Users className="size-7 text-slate-400" />
                <p className="text-sm font-medium text-slate-700">
                  Queue is clear for today
                </p>
                <p className="text-xs text-slate-500">
                  Incoming patients for today&apos;s slots will appear here in
                  order.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {todayQueue.map((appt, index) => (
                  <div
                    key={appt.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {appt.patient?.name || "Patient"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {appt.slotTime}
                        </p>
                      </div>
                    </div>
                    <AppointmentStatusBadge status={appt.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Part B.3 & D.1 — Earnings Summary + 7D/30D Revenue Chart */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Wallet className="size-4 text-sky-600" />
              Earnings Summary
            </CardTitle>
            <Link
              href="/dashboard/operator/earnings"
              className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800"
            >
              Details
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-xl border border-sky-200 bg-linear-to-br from-sky-50 via-white to-sky-100/70 p-4">
              <p className="text-xs font-medium text-slate-600">
                Last 7 Days (Paid Transactions)
              </p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900">
                ৳{weeklyRevenue.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-600">
                This Month (Paid Transactions)
              </p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900">
                ৳{monthlyRevenue.toLocaleString()}
              </p>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-xs text-slate-600">
              <span>Completed consultations</span>
              <span className="font-semibold text-slate-900">
                {analytics?.completedCount ?? 0}
              </span>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-3">
          <MiniBarChart
            title="Practice Revenue & Bookings"
            subtitle="Real daily totals from paid transactions and appointments"
            data={dailySeries}
            tone="sky"
            defaultMetric="revenue"
            defaultRange={7}
            emptyMessage="No transactions or bookings recorded in this period."
          />
        </div>
      </div>

      {/* Part B.5 Rating & Recent Reviews + Part D.3 Recent Activity Feed */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <MessageSquare className="size-4 text-sky-600" />
              Patient Reviews
            </CardTitle>
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              {analytics &&
              analytics.reviewCount > 0 &&
              analytics.averageRating !== null
                ? `${analytics.averageRating.toFixed(1)} (${analytics.reviewCount})`
                : "No ratings yet"}
            </span>
          </CardHeader>
          <CardContent>
            {recentReviews.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 px-5 py-8 text-center">
                <Star className="size-7 text-slate-400" />
                <p className="text-sm font-medium text-slate-700">
                  No ratings yet
                </p>
                <p className="text-xs text-slate-500">
                  Patient ratings and written feedback will appear here after
                  completed consultations.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentReviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">
                        {review.patientName}
                      </p>
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-700">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        {review.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {review.feedback}
                    </p>
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      {formatDate(review.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Activity className="size-4 text-sky-600" />
              Recent Activity
            </CardTitle>
            <Link
              href="/dashboard/operator/patients"
              className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800"
            >
              View all
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentAppointments.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 px-5 py-8 text-center">
                <Activity className="size-7 text-slate-400" />
                <p className="text-xs text-slate-500">
                  No recent bookings or consultations yet.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentAppointments.slice(0, 6).map((appt) => (
                  <div
                    key={appt.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {appt.patient?.name || "Patient"} &middot;{" "}
                        {formatDate(appt.date)} ({appt.slotTime})
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Booked {formatDateTimeShort(appt.createdAt)} &middot; ৳
                        {appt.consultationFee.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <AppointmentStatusBadge status={appt.status} />
                      <PaymentStatusBadge status={appt.paymentStatus} />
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
