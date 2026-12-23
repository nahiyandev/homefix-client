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
  ExternalLink,
  Heart,
  Loader2,
  RotateCcw,
  Stethoscope,
  Video,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeletons";
import { HoldCountdownBadge } from "@/components/dashboard/HoldCountdownBadge";
import { MiniBarChart } from "@/components/dashboard/MiniBarChart";
import {
  BookingStatusBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { ProviderAvatar } from "@/components/Providers/ProviderAvatar";
import {
  formatPaymentMethodLabel,
  GatewaySelector,
  isMfsGateway,
  isValidMfsSenderNumber,
  MfsPaymentFields,
  usePublicPaymentSettings,
} from "@/components/payments/GatewaySelector";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import {
  ApiError,
  BookingApi,
  paymentApi,
  wishlistApi,
} from "@/lib/api";
import type {
  Booking,
  DailyMetricPoint,
  Provider,
  PaymentGateway,
  Transaction,
} from "@/types/auth";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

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

const getCountdownLabel = (dateIso: string, slotTime: string): string => {
  const apptDay = dateIso.slice(0, 10);
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const [y, m, d] = apptDay.split("-").map(Number);
  if (!y || !m || !d) return slotTime;
  const targetUtc = Date.UTC(y, m - 1, d);
  const diffDays = Math.round((targetUtc - todayUtc) / MS_PER_DAY);

  if (diffDays === 0) return `Today at ${slotTime}`;
  if (diffDays === 1) return `Tomorrow at ${slotTime}`;
  if (diffDays > 1) return `In ${diffDays} days · ${slotTime}`;
  return `${Math.abs(diffDays)} day${Math.abs(diffDays) === 1 ? "" : "s"} ago`;
};

const buildCustomerDailySeries30d = (
  Bookings: Booking[],
  transactions: Transaction[]
): DailyMetricPoint[] => {
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const startUtc = todayUtc - 29 * MS_PER_DAY;

  const apptMap = new Map<string, number>();
  const spendMap = new Map<string, number>();

  for (const appt of Bookings) {
    const key = (appt.createdAt || appt.date || "").slice(0, 10);
    if (key) apptMap.set(key, (apptMap.get(key) ?? 0) + 1);
  }

  for (const tx of transactions) {
    if (tx.status !== "Paid") continue;
    const key = (tx.createdAt || tx.date || "").slice(0, 10);
    if (key) spendMap.set(key, (spendMap.get(key) ?? 0) + tx.amount);
  }

  const series: DailyMetricPoint[] = [];
  for (let i = 0; i < 30; i += 1) {
    const dayKey = new Date(startUtc + i * MS_PER_DAY)
      .toISOString()
      .slice(0, 10);
    series.push({
      date: dayKey,
      Bookings: apptMap.get(dayKey) ?? 0,
      revenue: spendMap.get(dayKey) ?? 0,
    });
  }
  return series;
};

export default function CustomerOverviewPage() {
  const { user } = useAuth();
  const [Bookings, setBookings] = useState<Booking[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [wishlist, setWishlist] = useState<Provider[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payPickerId, setPayPickerId] = useState<string | null>(null);
  const [selectedGateway, setSelectedGateway] =
    useState<PaymentGateway>("stripe");
  const [mfsTrxId, setMfsTrxId] = useState("");
  const [mfsSenderNumber, setMfsSenderNumber] = useState("");
  const { settings: paymentSettings } = usePublicPaymentSettings();

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      setIsLoading(true);
      try {
        const [BookingsRes, paymentsRes, wishlistRes] = await Promise.all([
          BookingApi.mine({ page: 1, pageSize: 50 }),
          paymentApi.mine(),
          wishlistApi.list().catch(() => ({ status: "ok" as const, Providers: [] })),
        ]);

        if (active) {
          setBookings(BookingsRes.data);
          setTransactions(paymentsRes.transactions);
          setWishlist(wishlistRes.Providers);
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
    const upcoming = Bookings.filter(
      (a) =>
        a.status === "Pending" ||
        a.status === "Confirmed" ||
        a.status === "In-Progress"
    );
    const completed = Bookings.filter((a) => a.status === "Completed");
    const cancelledCount = Bookings.filter(
      (a) => a.status === "Cancelled"
    ).length;
    const totalSpent = transactions
      .filter((tx) => tx.status === "Paid")
      .reduce((sum, tx) => sum + tx.amount, 0);

    const sortedUpcoming = [...upcoming].sort((a, b) => {
      const dateDiff =
        new Date(a.date).getTime() - new Date(b.date).getTime();
      if (dateDiff !== 0) return dateDiff;
      return parseTimeToMinutes(a.slotTime) - parseTimeToMinutes(b.slotTime);
    });

    const nextBooking = sortedUpcoming[0] ?? null;

    const lastCompletedWithProvider =
      [...completed]
        .filter((a) => Boolean(a.Provider?.id))
        .sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )[0] ?? null;

    const totalCount = Bookings.length;
    const completionPct =
      totalCount > 0 ? Math.round((completed.length / totalCount) * 100) : 0;

    return {
      totalCount,
      upcomingList: sortedUpcoming,
      upcomingCount: upcoming.length,
      completedCount: completed.length,
      cancelledCount,
      totalSpent,
      completionPct,
      nextBooking,
      lastCompletedWithProvider,
    };
  }, [Bookings, transactions]);

  const dailySeries = useMemo(
    () => buildCustomerDailySeries30d(Bookings, transactions),
    [Bookings, transactions]
  );

  const handlePayNow = async (
    BookingId: string,
    gateway: PaymentGateway
  ) => {
    if (isMfsGateway(gateway)) {
      const cleanedTrx = mfsTrxId.trim();
      const cleanedSender = mfsSenderNumber.replace(/[\s-]/g, "").trim();
      if (cleanedTrx.length < 4) {
        toast.error("Please enter a valid Transaction ID (TrxID).");
        return;
      }
      if (!isValidMfsSenderNumber(cleanedSender)) {
        toast.error(
          `Please enter your 11-digit ${formatPaymentMethodLabel(gateway)} number (01XXXXXXXXX).`
        );
        return;
      }

      setPayingId(BookingId);
      try {
        const res = await paymentApi.initiateMfs({
          BookingId,
          gateway,
          trxId: cleanedTrx,
          senderNumber: cleanedSender,
        });
        setBookings((prev) =>
          prev.map((item) =>
            item.id === BookingId
              ? {
                  ...item,
                  status:
                    res.Booking?.status ??
                    (item.status === "Pending" ? "Confirmed" : item.status),
                  paymentStatus: res.Booking?.paymentStatus ?? "Paid",
                  transactionId:
                    res.Booking?.transactionId ?? res.transaction.transactionId,
                  holdExpiresAt: undefined,
                  latestMfsPayment: {
                    id: res.transaction.id,
                    gateway,
                    mfsTransactionId: res.transaction.mfsTransactionId,
                    mfsSenderNumber: res.transaction.mfsSenderNumber,
                    mfsStatus: "verified",
                    createdAt: res.transaction.createdAt,
                  },
                }
              : item
          )
        );
        setTransactions((prev) => [res.transaction, ...prev]);
        setPayPickerId(null);
        setMfsTrxId("");
        setMfsSenderNumber("");
        toast.success(
          `${formatPaymentMethodLabel(gateway)} payment confirmed! Your Booking is now Confirmed.`
        );
      } catch (error) {
        toast.error(
          error instanceof ApiError
            ? error.message
            : "Failed to confirm mobile banking payment."
        );
      } finally {
        setPayingId(null);
      }
      return;
    }

    setPayingId(BookingId);
    try {
      const res = await paymentApi.initiate(BookingId, gateway);
      const url = res.gatewayUrl || res.GatewayPageURL;
      if (url) {
        window.location.assign(url);
        return;
      }
      toast.error("Payment gateway did not return a checkout URL.");
      setPayingId(null);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Unable to initiate payment right now."
      );
      setPayingId(null);
    }
  };

  if (isLoading) {
    return <DashboardSkeleton metricCount={4} />;
  }

  const metricCards = [
    {
      label: "Upcoming Bookings",
      value: String(stats.upcomingCount),
      icon: CalendarClock,
    },
    {
      label: "Completed Bookings",
      value: String(stats.completedCount),
      icon: CalendarCheck,
    },
    {
      label: "Total Spent",
      value: `৳${stats.totalSpent.toLocaleString()}`,
      icon: Wallet,
    },
    {
      label: "Cancelled",
      value: String(stats.cancelledCount),
      icon: CalendarX2,
    },
  ];

  const quickActions = [
    {
      label: "Find a Provider",
      desc: "Browse verified providers",
      href: "/providers",
      icon: Stethoscope,
    },
    {
      label: "My Bookings",
      desc: "Manage bookings & reviews",
      href: "/dashboard/customer/bookings",
      icon: CalendarCheck,
    },
    {
      label: "Payment History",
      desc: "Invoices & receipts",
      href: "/dashboard/customer/payments",
      icon: CreditCard,
    },
    {
      label: "Wishlist",
      desc: `${wishlist.length} saved provider${wishlist.length === 1 ? "" : "s"}`,
      href: "/dashboard/customer/wishlist",
      icon: Heart,
    },
  ];

  const recentPayments = transactions.slice(0, 4);
  const nextAppt = stats.nextBooking;
  const bookAgainProvider = stats.lastCompletedWithProvider?.Provider ?? null;

  return (
    <div className="space-y-6">
      <WelcomeBanner
        role="Customer"
        portalLabel="Customer Portal"
        userName={user?.name || "Customer"}
        subtitle="Your home services, in one place — track upcoming bookings, saved providers, and invoices."
        actions={
          <Link href="/providers">
            <Button
              type="button"
              className="gap-2 bg-teal-600 text-white hover:bg-teal-700"
            >
              <Stethoscope className="size-4" />
              Find a Provider
            </Button>
          </Link>
        }
      />

      {/* Part A.1 — Prominent Next Booking Hero Card */}
      <section className="overflow-hidden rounded-2xl border border-teal-200 bg-linear-to-br from-teal-50 via-white to-teal-100/70 p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-teal-700 uppercase">
            <CalendarClock className="size-4" />
            Next Upcoming Booking
          </span>
          {nextAppt ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white px-3 py-1 text-xs font-semibold text-teal-800 shadow-2xs">
              <Clock className="size-3.5 text-teal-600" />
              {getCountdownLabel(nextAppt.date, nextAppt.slotTime)}
            </span>
          ) : null}
        </div>

        {nextAppt ? (
          <div className="mt-4 space-y-4">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <ProviderAvatar
                  name={nextAppt.Provider?.name || "Service Provider"}
                  src={nextAppt.Provider?.profileImage}
                  size="lg"
                />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-slate-900">
                      {nextAppt.Provider?.name || "Assigned Provider"}
                    </h2>
                    <BookingStatusBadge status={nextAppt.status} />
                    {nextAppt.paymentStatus !== "Paid" &&
                    nextAppt.latestMfsPayment?.mfsStatus === "pending" ? (
                      <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        Payment Verification Pending
                      </span>
                    ) : (
                      <PaymentStatusBadge status={nextAppt.paymentStatus} />
                    )}
                    {nextAppt.status === "Pending" &&
                    nextAppt.paymentStatus !== "Paid" &&
                    nextAppt.latestMfsPayment?.mfsStatus !== "pending" ? (
                      <HoldCountdownBadge
                        holdExpiresAt={nextAppt.holdExpiresAt}
                      />
                    ) : null}
                    {nextAppt.consultationMode ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                          nextAppt.consultationMode === "Online"
                            ? "border-sky-200 bg-sky-50 text-sky-700"
                            : "border-slate-200 bg-white text-slate-600"
                        }`}
                      >
                        {nextAppt.consultationMode === "Online" ? (
                          <Video className="size-3" />
                        ) : null}
                        {nextAppt.consultationMode}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                    {nextAppt.Provider?.category ? (
                      <span className="font-medium text-teal-700">
                        {nextAppt.Provider.category}
                      </span>
                    ) : null}
                    {nextAppt.Provider?.clinic ? (
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="size-3.5 text-teal-600" />
                        {nextAppt.Provider.clinic}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-700">
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="size-3.5 text-teal-600" />
                      {formatDate(nextAppt.date)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3.5 text-teal-600" />
                      {nextAppt.slotTime}
                    </span>
                    <span className="font-semibold text-teal-800">
                      Fee: ৳{nextAppt.consultationFee.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {(nextAppt.status === "Confirmed" ||
                  nextAppt.status === "In-Progress") &&
                nextAppt.consultationMode === "Online" &&
                nextAppt.meetingLink ? (
                  <a
                    href={nextAppt.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      type="button"
                      className="gap-1.5 bg-teal-600 text-white hover:bg-teal-700"
                    >
                      <Video className="size-4" />
                      Join Google Meet
                      <ExternalLink className="size-3.5" />
                    </Button>
                  </a>
                ) : null}

                {nextAppt.paymentStatus !== "Paid" &&
                nextAppt.latestMfsPayment?.mfsStatus !== "pending" &&
                (nextAppt.status === "Pending" ||
                  nextAppt.status === "Confirmed") ? (
                  <Button
                    type="button"
                    disabled={payingId === nextAppt.id}
                    onClick={() => {
                      setSelectedGateway("stripe");
                      setMfsTrxId("");
                      setMfsSenderNumber("");
                      setPayPickerId((prev) =>
                        prev === nextAppt.id ? null : nextAppt.id
                      );
                    }}
                    className="gap-1.5 bg-teal-600 text-white hover:bg-teal-700"
                  >
                    {payingId === nextAppt.id ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <CreditCard className="size-4" />
                    )}
                    {payPickerId === nextAppt.id ? "Close Payment" : "Pay Now"}
                  </Button>
                ) : null}

                <Link href="/dashboard/customer/bookings">
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-1.5 border-teal-200 bg-white text-teal-800 hover:bg-teal-50"
                  >
                    View Details
                    <ArrowRight className="size-4" />
                  </Button>
                </Link>
              </div>
            </div>

            {(nextAppt.status === "Confirmed" ||
              nextAppt.status === "In-Progress") &&
            nextAppt.consultationMode === "Online" &&
            !nextAppt.meetingLink ? (
              <div className="flex items-center gap-2 rounded-xl border border-sky-200 bg-white/90 px-3.5 py-2.5 text-xs font-medium text-sky-800">
                <Video className="size-4 shrink-0 text-sky-600" />
                Meeting link will be shared by the Provider
              </div>
            ) : null}

            {nextAppt.paymentStatus !== "Paid" &&
            payPickerId === nextAppt.id ? (
              <div className="space-y-3 rounded-xl border border-teal-200 bg-white p-4">
                <Label className="text-xs font-semibold text-slate-900">
                  Choose payment method for ৳
                  {nextAppt.consultationFee.toLocaleString()}
                </Label>
                <GatewaySelector
                  value={selectedGateway}
                  onChange={setSelectedGateway}
                  disabled={payingId === nextAppt.id}
                  compact
                  bkashNumber={paymentSettings.bkashNumber}
                  nagadNumber={paymentSettings.nagadNumber}
                  rocketNumber={paymentSettings.rocketNumber}
                />
                {isMfsGateway(selectedGateway) ? (
                  <MfsPaymentFields
                    gateway={selectedGateway}
                    amount={nextAppt.consultationFee}
                    receivingNumber={
                      selectedGateway === "bkash"
                        ? paymentSettings.bkashNumber || ""
                        : selectedGateway === "nagad"
                          ? paymentSettings.nagadNumber || ""
                          : paymentSettings.rocketNumber || ""
                    }
                    trxId={mfsTrxId}
                    senderNumber={mfsSenderNumber}
                    onTrxIdChange={setMfsTrxId}
                    onSenderNumberChange={setMfsSenderNumber}
                    disabled={payingId === nextAppt.id}
                    idPrefix={`hero-mfs-${nextAppt.id}`}
                  />
                ) : null}
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={payingId === nextAppt.id}
                    onClick={() => setPayPickerId(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={payingId === nextAppt.id}
                    onClick={() =>
                      void handlePayNow(nextAppt.id, selectedGateway)
                    }
                    className="gap-1.5 bg-teal-600 text-white hover:bg-teal-700"
                  >
                    {payingId === nextAppt.id ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        {isMfsGateway(selectedGateway)
                          ? "Confirming..."
                          : "Redirecting..."}
                      </>
                    ) : (
                      <>
                        <CreditCard className="size-3.5" />
                        {isMfsGateway(selectedGateway)
                          ? "Confirm Payment"
                          : "Pay with Stripe"}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-xl border border-dashed border-teal-200 bg-white/80 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Stethoscope className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  No upcoming Bookings scheduled
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Explore verified providers across service categories and book a
                  available slot.
                </p>
              </div>
            </div>
            <Link href="/providers">
              <Button
                type="button"
                className="gap-1.5 bg-teal-600 text-white hover:bg-teal-700"
              >
                Find a Provider
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
        )}
      </section>

      {/* Part E & F — 4 Teal-Gradient Metric Cards + Completion Progress */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.label}
              className="rounded-2xl border-teal-200 bg-linear-to-br from-teal-50 via-white to-teal-100/70 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <CardContent className="flex items-start justify-between gap-3 pt-5">
                <div>
                  <p className="text-xs font-medium text-slate-600">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                </div>
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                  <Icon className="size-5" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Part F.3 — Customer Completion Progress Bar */}
      <section className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Care Completion Progress
            </h2>
            <p className="text-xs text-slate-500">
              {stats.completedCount} of {stats.totalCount} total Bookings
              completed
            </p>
          </div>
          <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 text-xs font-bold text-teal-700">
            {stats.completionPct}%
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            style={{ width: `${stats.completionPct}%` }}
            className="h-full rounded-full bg-teal-600 transition-all duration-300"
          />
        </div>
      </section>

      {/* Part C.2 — Upcoming Bookings List (with Pay Now + Join Google Meet) */}
      {stats.upcomingList.length > 0 ? (
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <CalendarClock className="size-4 text-teal-600" />
              Upcoming Bookings ({stats.upcomingList.length})
            </CardTitle>
            <Link
              href="/dashboard/customer/bookings"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              Manage all
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.upcomingList.slice(0, 5).map((appt) => {
              const isUnpaid = appt.paymentStatus !== "Paid";
              const isOnlineConfirmed =
                appt.status === "Confirmed" &&
                appt.consultationMode === "Online";
              const pickerKey = `list-${appt.id}`;
              const isPickerOpen = payPickerId === pickerKey;
              const isPaying = payingId === appt.id;

              return (
                <div
                  key={appt.id}
                  className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <ProviderAvatar
                        name={appt.Provider?.name || "Service Provider"}
                        src={appt.Provider?.profileImage}
                        size="sm"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-slate-900">
                            {appt.Provider?.name || "Service Provider"}
                          </p>
                          <BookingStatusBadge status={appt.status} />
                          <PaymentStatusBadge status={appt.paymentStatus} />
                          {appt.status === "Pending" &&
                          appt.paymentStatus !== "Paid" ? (
                            <HoldCountdownBadge
                              holdExpiresAt={appt.holdExpiresAt}
                            />
                          ) : null}
                        </div>
                        <p className="text-xs text-slate-600">
                          {formatDate(appt.date)} · {appt.slotTime}
                          {appt.consultationMode
                            ? ` · ${appt.consultationMode}`
                            : ""}{" "}
                          ·{" "}
                          <strong className="text-teal-800">
                            ৳{appt.consultationFee.toLocaleString()}
                          </strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isOnlineConfirmed && appt.meetingLink ? (
                        <a
                          href={appt.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button
                            type="button"
                            size="sm"
                            className="gap-1.5 bg-teal-600 text-white hover:bg-teal-700"
                          >
                            <Video className="size-3.5" />
                            Join Google Meet
                            <ExternalLink className="size-3" />
                          </Button>
                        </a>
                      ) : null}

                      {isUnpaid &&
                      appt.latestMfsPayment?.mfsStatus !== "pending" ? (
                        <Button
                          type="button"
                          size="sm"
                          disabled={isPaying}
                          onClick={() => {
                            setSelectedGateway("stripe");
                            setMfsTrxId("");
                            setMfsSenderNumber("");
                            setPayPickerId((prev) =>
                              prev === pickerKey ? null : pickerKey
                            );
                          }}
                          className="gap-1.5 bg-teal-600 text-white hover:bg-teal-700"
                        >
                          <CreditCard className="size-3.5" />
                          {isPickerOpen ? "Close" : "Pay Now"}
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  {isOnlineConfirmed && !appt.meetingLink ? (
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700">
                      <Video className="size-3.5" />
                      Meeting link will be shared by the Provider
                    </p>
                  ) : null}

                  {isUnpaid && isPickerOpen ? (
                    <div className="space-y-3 rounded-xl border border-teal-200 bg-white p-3.5">
                      <GatewaySelector
                        value={selectedGateway}
                        onChange={setSelectedGateway}
                        disabled={isPaying}
                        compact
                        bkashNumber={paymentSettings.bkashNumber}
                        nagadNumber={paymentSettings.nagadNumber}
                        rocketNumber={paymentSettings.rocketNumber}
                      />
                      {isMfsGateway(selectedGateway) ? (
                        <MfsPaymentFields
                          gateway={selectedGateway}
                          amount={appt.consultationFee}
                          receivingNumber={
                            selectedGateway === "bkash"
                              ? paymentSettings.bkashNumber || ""
                              : selectedGateway === "nagad"
                                ? paymentSettings.nagadNumber || ""
                                : paymentSettings.rocketNumber || ""
                          }
                          trxId={mfsTrxId}
                          senderNumber={mfsSenderNumber}
                          onTrxIdChange={setMfsTrxId}
                          onSenderNumberChange={setMfsSenderNumber}
                          disabled={isPaying}
                          idPrefix={`list-mfs-${appt.id}`}
                        />
                      ) : null}
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isPaying}
                          onClick={() => setPayPickerId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={isPaying}
                          onClick={() =>
                            void handlePayNow(appt.id, selectedGateway)
                          }
                          className="gap-1.5 bg-teal-600 text-white hover:bg-teal-700"
                        >
                          {isPaying ? (
                            <>
                              <Loader2 className="size-3.5 animate-spin" />
                              {isMfsGateway(selectedGateway)
                                ? "Confirming..."
                                : "Redirecting..."}
                            </>
                          ) : (
                            <>
                              <CreditCard className="size-3.5" />
                              {isMfsGateway(selectedGateway)
                                ? "Confirm Payment"
                                : "Pay with Stripe"}
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : null}

      {/* Part A.4 — Quick Actions Row */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className="group flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:bg-teal-50/40 hover:shadow-md"
            >
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition-colors group-hover:bg-teal-600 group-hover:text-white">
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">
                  {action.label}
                </p>
                <p className="truncate text-xs text-slate-500">{action.desc}</p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-600" />
            </Link>
          );
        })}
      </section>

      {/* Part D — Activity Chart + Part A.2 Book Again */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <MiniBarChart
            title="Your Care & Spending Activity"
            subtitle="Based on your recorded bookings and completed payments"
            data={dailySeries}
            tone="teal"
            defaultMetric="Bookings"
            defaultRange={7}
            emptyMessage="No bookings or payments recorded in this period yet."
          />
        </div>

        {/* Part A.2 — Book Again Card */}
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <RotateCcw className="size-4 text-teal-600" />
              Book Again
            </CardTitle>
          </CardHeader>
          <CardContent>
            {bookAgainProvider ? (
              <div className="space-y-4 rounded-xl border border-teal-100 bg-teal-50/40 p-4">
                <div className="flex items-center gap-3">
                  <ProviderAvatar
                    name={bookAgainProvider.name}
                    src={bookAgainProvider.profileImage}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {bookAgainProvider.name}
                    </p>
                    {bookAgainProvider.category ? (
                      <p className="truncate text-xs font-medium text-teal-700">
                        {bookAgainProvider.category}
                      </p>
                    ) : null}
                    <p className="mt-0.5 text-xs text-slate-500">
                      Last booking:{" "}
                      {formatDate(stats.lastCompletedWithProvider?.date || "")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-teal-100 pt-3">
                  <span className="text-sm font-bold text-teal-800">
                    ৳
                    {(
                      bookAgainProvider.consultationFee ??
                      stats.lastCompletedWithProvider?.consultationFee ??
                      0
                    ).toLocaleString()}
                  </span>
                  <Link href={`/providers/${bookAgainProvider.id}`}>
                    <Button
                      type="button"
                      size="sm"
                      className="gap-1.5 bg-teal-600 text-white hover:bg-teal-700"
                    >
                      Book Again
                      <ArrowRight className="size-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-slate-200 px-5 py-8 text-center">
                <RotateCcw className="size-7 text-slate-400" />
                <p className="text-sm font-medium text-slate-700">
                  No completed bookings yet
                </p>
                <p className="text-xs text-slate-500">
                  Once you finish a booking, you can quickly re-book the
                  same provider here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Part A.3 — Favourite Providers + Recent Payments */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Heart className="size-4 text-teal-600" />
              Favourite Providers
            </CardTitle>
            <Link
              href="/dashboard/customer/wishlist"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              View wishlist
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {wishlist.length === 0 ? (
              <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-slate-200 px-5 py-8 text-center">
                <Heart className="size-7 text-slate-400" />
                <p className="text-sm font-medium text-slate-700">
                  No favourite Providers saved yet
                </p>
                <p className="text-xs text-slate-500">
                  Tap the heart icon on any provider profile to keep them
                  handy here.
                </p>
                <Link href="/providers">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="mt-1 border-teal-200 text-teal-700 hover:bg-teal-50"
                  >
                    Explore Providers
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {wishlist.slice(0, 4).map((doc) => (
                  <Link
                    key={doc.id}
                    href={`/providers/${doc.id}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-all hover:-translate-y-0.5 hover:border-teal-200 hover:bg-teal-50/40 hover:shadow-xs"
                  >
                    <ProviderAvatar
                      name={doc.name}
                      src={doc.profileImage}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {doc.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {doc.category || "Service Provider"}
                      </p>
                    </div>
                    {typeof doc.consultationFee === "number" ? (
                      <span className="shrink-0 text-xs font-bold text-teal-700">
                        ৳{doc.consultationFee.toLocaleString()}
                      </span>
                    ) : null}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">
              Recent Payments
            </CardTitle>
            <Link
              href="/dashboard/customer/payments"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              History
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentPayments.length > 0 ? (
              <div className="space-y-2.5">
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
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 px-5 py-8 text-center">
                <CreditCard className="size-7 text-slate-400" />
                <p className="text-xs text-slate-600">
                  No payments recorded yet.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
