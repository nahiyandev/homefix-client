"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  MapPin,
  Plus,
  Search,
  Star,
  Stethoscope,
  Video,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { HoldCountdownBadge } from "@/components/dashboard/HoldCountdownBadge";
import {
  BookingStatusBadge,
  AttendanceBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { ProviderAvatar } from "@/components/Providers/ProviderAvatar";
import {
  formatPaymentMethodLabel,
  GatewaySelector,
  isMfsGateway,
  isValidMfsSenderNumber,
  MfsPaymentFields,
  usePublicPaymentSettings,
} from "@/components/payments/GatewaySelector";
import { JitsiVideoModal } from "@/components/video/JitsiVideoModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { ApiError, BookingApi, paymentApi, reviewApi } from "@/lib/api";
import type {
  Booking,
  BookingStatus,
  PaymentGateway,
} from "@/types/auth";

const STATUS_TABS: Array<{ key: "all" | BookingStatus; label: string }> = [
  { key: "all", label: "All" },
  { key: "Pending", label: "Pending" },
  { key: "Confirmed", label: "Confirmed" },
  { key: "In-Progress", label: "In-Progress" },
  { key: "Completed", label: "Completed" },
  { key: "Cancelled", label: "Cancelled" },
];

export default function CustomerBookingsPage() {
  const { user } = useAuth();
  const [Bookings, setBookings] = useState<Booking[]>([]);
  const [activeVideoAppt, setActiveVideoAppt] = useState<Booking | null>(
    null
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20>(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>(
    "all"
  );

  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payPickerId, setPayPickerId] = useState<string | null>(null);
  const [selectedGateway, setSelectedGateway] =
    useState<PaymentGateway>("stripe");
  const [mfsTrxId, setMfsTrxId] = useState("");
  const [mfsSenderNumber, setMfsSenderNumber] = useState("");
  const { settings: paymentSettings } = usePublicPaymentSettings();
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<
    string | null
  >(null);
  const [downloadingNotesId, setDownloadingNotesId] = useState<string | null>(
    null
  );
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewFeedback, setReviewFeedback] = useState<string>("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;

    const loadBookings = async () => {
      setIsLoading(true);
      try {
        const res = await BookingApi.mine({ page, pageSize });
        if (active) {
          setBookings(res.data);
          setTotalItems(res.pagination.totalItems);
          setTotalPages(res.pagination.totalPages);
          setHasNext(res.pagination.hasNext);
        }
      } catch (error) {
        if (active) {
          const message =
            error instanceof ApiError
              ? error.message
              : "Failed to load your Bookings.";
          toast.error(message);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadBookings();

    return () => {
      active = false;
    };
  }, [page, pageSize]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return Bookings.filter((appt) => {
      if (statusFilter !== "all" && appt.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        appt.Provider?.name ?? "",
        appt.Provider?.category ?? "",
        appt.Provider?.clinic ?? "",
        appt.Provider?.location ?? "",
        appt.status,
        appt.paymentStatus,
        appt.consultationMode ?? "",
        appt.slotTime,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [Bookings, searchQuery, statusFilter]);

  const handleCancel = async (BookingId: string) => {
    setCancellingId(BookingId);
    try {
      const res = await BookingApi.cancel(BookingId);
      setBookings((prev) =>
        prev.map((item) =>
          item.id === BookingId ? res.Booking : item
        )
      );
      if (payPickerId === BookingId) {
        setPayPickerId(null);
      }
      toast.success("Booking cancelled successfully.");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to cancel this Booking.";
      toast.error(message);
    } finally {
      setCancellingId(null);
    }
  };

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
      const payment = await paymentApi.initiate(BookingId, gateway);
      window.location.assign(payment.gatewayUrl);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Unable to start payment session."
      );
      setPayingId(null);
    }
  };

  const handleDownloadInvoice = async (BookingId: string) => {
    setDownloadingInvoiceId(BookingId);
    try {
      await paymentApi.downloadInvoice(BookingId);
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

  const handleDownloadNotes = async (BookingId: string) => {
    setDownloadingNotesId(BookingId);
    try {
      await BookingApi.downloadNotesPdf(BookingId);
      toast.success("Service notes PDF downloaded.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Unable to download service notes PDF."
      );
    } finally {
      setDownloadingNotesId(null);
    }
  };

  const openReviewForm = (BookingId: string) => {
    setPayPickerId(null);
    setReviewingId((prev) => (prev === BookingId ? null : BookingId));
    setReviewRating(5);
    setReviewFeedback("");
  };

  const handleSubmitReview = async (BookingId: string) => {
    if (reviewFeedback.trim().length < 3) {
      toast.error("Please write a short feedback note before submitting.");
      return;
    }

    setSubmittingReview(true);
    try {
      await reviewApi.create({
        BookingId,
        rating: reviewRating,
        feedback: reviewFeedback.trim(),
      });

      setBookings((prev) =>
        prev.map((item) =>
          item.id === BookingId ? { ...item, hasReviewed: true } : item
        )
      );
      setReviewingId(null);
      setReviewFeedback("");
      setReviewRating(5);
      toast.success("Thank you! Your review has been published.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to submit your review."
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const renderPayDrawer = (Booking: Booking) => {
    const isPaying = payingId === Booking.id;
    const isMfs = isMfsGateway(selectedGateway);
    return (
      <div className="space-y-3 rounded-xl border border-teal-200 bg-teal-50/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label className="text-xs font-semibold text-slate-900">
            Choose payment method for ৳
            {Booking.consultationFee.toLocaleString()}
          </Label>
          <button
            type="button"
            onClick={() => setPayPickerId(null)}
            className="text-xs font-medium text-slate-500 hover:text-slate-700"
          >
            Close
          </button>
        </div>
        <GatewaySelector
          value={selectedGateway}
          onChange={setSelectedGateway}
          disabled={isPaying}
          compact
          bkashNumber={paymentSettings.bkashNumber}
          nagadNumber={paymentSettings.nagadNumber}
          rocketNumber={paymentSettings.rocketNumber}
        />
        {isMfs ? (
          <MfsPaymentFields
            gateway={selectedGateway}
            amount={Booking.consultationFee}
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
            idPrefix={`appt-mfs-${Booking.id}`}
          />
        ) : null}
        <div className="flex flex-wrap items-center justify-end gap-2">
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
            onClick={() => void handlePayNow(Booking.id, selectedGateway)}
            className="gap-1.5 bg-teal-600 text-white hover:bg-teal-700"
          >
            {isPaying ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                {isMfs ? "Confirming..." : "Redirecting..."}
              </>
            ) : (
              <>
                <CreditCard className="size-3.5" />
                {isMfs ? "Confirm Payment" : "Pay with Stripe"}
              </>
            )}
          </Button>
        </div>
      </div>
    );
  };

  const renderReviewDrawer = (Booking: Booking) => {
    return (
      <div className="space-y-3 rounded-xl border border-teal-200 bg-teal-50/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label className="text-xs font-semibold text-slate-900">
            Rate your booking with{" "}
            {Booking.Provider?.name || "this provider"}
          </Label>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((starValue) => (
              <button
                key={starValue}
                type="button"
                aria-label={`Rate ${starValue} out of 5`}
                disabled={submittingReview}
                onClick={() => setReviewRating(starValue)}
                className="rounded p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={`size-5 ${
                    starValue <= reviewRating
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-300"
                  }`}
                />
              </button>
            ))}
            <span className="ml-1 text-xs font-semibold text-slate-600">
              {reviewRating} / 5
            </span>
          </div>
        </div>

        <textarea
          rows={3}
          placeholder="..."
          aria-label="Booking feedback"
          value={reviewFeedback}
          onChange={(e) => setReviewFeedback(e.target.value)}
          disabled={submittingReview}
          className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={submittingReview}
            onClick={() => setReviewingId(null)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={submittingReview}
            onClick={() => void handleSubmitReview(Booking.id)}
            className="gap-1.5 bg-teal-600 text-white hover:bg-teal-700"
          >
            {submittingReview ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Review"
            )}
          </Button>
        </div>
      </div>
    );
  };

  const renderActionButtons = (Booking: Booking) => {
    const isCancelling = cancellingId === Booking.id;
    const isPaying = payingId === Booking.id;
    const isDownloading = downloadingInvoiceId === Booking.id;
    const isDownloadingNotes = downloadingNotesId === Booking.id;
    const isOnlineActive =
      (Booking.status === "Confirmed" ||
        Booking.status === "In-Progress") &&
      Booking.consultationMode === "Online";
    const canJoin = isOnlineActive && Boolean(Booking.meetingLink);
    const isMfsPending =
      Booking.paymentStatus !== "Paid" &&
      Booking.latestMfsPayment?.mfsStatus === "pending";
    const isMfsRejected =
      Booking.paymentStatus !== "Paid" &&
      Booking.latestMfsPayment?.mfsStatus === "rejected";
    const canPay =
      (Booking.status === "Pending" ||
        Booking.status === "Confirmed") &&
      Booking.paymentStatus !== "Paid" &&
      !isMfsPending;
    const canDownloadInvoice = Booking.paymentStatus === "Paid";
    const canDownloadNotes = Booking.status === "Completed";
    const canLeaveReview =
      Booking.status === "Completed" && !Booking.hasReviewed;
    const canCancel = Booking.status === "Pending";
    const isReviewOpen = reviewingId === Booking.id;
    const isPayOpen = payPickerId === Booking.id;

    if (
      !canJoin &&
      !canPay &&
      !canDownloadInvoice &&
      !canDownloadNotes &&
      !canLeaveReview &&
      !canCancel
    ) {
      return <span className="text-xs text-slate-400">&mdash;</span>;
    }

    return (
      <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
        {Booking.status === "In-Progress" &&
        Booking.consultationMode === "Online" ? (
          <Button
            type="button"
            size="sm"
            onClick={() => setActiveVideoAppt(Booking)}
            className="h-8 gap-1 rounded-lg bg-indigo-600 px-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Video className="size-3.5" />
            Join Video Call
          </Button>
        ) : canJoin && Booking.meetingLink ? (
          <a
            href={Booking.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              type="button"
              size="sm"
              className="h-8 gap-1 rounded-lg bg-teal-600 px-2.5 text-xs text-white hover:bg-teal-700"
            >
              <Video className="size-3.5" />
              Join Google Meet
              <ExternalLink className="size-3" />
            </Button>
          </a>
        ) : null}

        {canPay ? (
          <Button
            type="button"
            size="sm"
            disabled={isPaying || isCancelling}
            onClick={() => {
              setReviewingId(null);
              setSelectedGateway("stripe");
              setMfsTrxId("");
              setMfsSenderNumber("");
              setPayPickerId((prev) =>
                prev === Booking.id ? null : Booking.id
              );
            }}
            className="h-8 gap-1 rounded-lg bg-teal-600 px-2.5 text-xs text-white hover:bg-teal-700"
          >
            {isPaying ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <CreditCard className="size-3.5" />
            )}
            {isPayOpen
              ? "Close"
              : isMfsRejected
                ? "Submit New TrxID"
                : "Pay Now"}
          </Button>
        ) : null}

        {canDownloadInvoice ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isDownloading}
            onClick={() => void handleDownloadInvoice(Booking.id)}
            className="h-8 gap-1 rounded-lg px-2.5 text-xs"
          >
            {isDownloading ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Download className="size-3.5 text-teal-600" />
            )}
            Invoice
          </Button>
        ) : null}

        {canDownloadNotes ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isDownloadingNotes}
            onClick={() => void handleDownloadNotes(Booking.id)}
            className="h-8 gap-1 rounded-lg border-teal-200 px-2.5 text-xs text-teal-800 hover:bg-teal-50"
          >
            {isDownloadingNotes ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <FileText className="size-3.5 text-teal-600" />
            )}
            Download Notes (PDF)
          </Button>
        ) : null}

        {canLeaveReview ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => openReviewForm(Booking.id)}
            className="h-8 gap-1 rounded-lg border-amber-200 px-2.5 text-xs text-amber-800 hover:bg-amber-50"
          >
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {isReviewOpen ? "Close" : "Review"}
          </Button>
        ) : null}

        {canCancel ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isCancelling || isPaying}
            onClick={() => void handleCancel(Booking.id)}
            className="h-8 gap-1 rounded-lg border-rose-200 px-2.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            {isCancelling ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <XCircle className="size-3.5" />
            )}
            Cancel
          </Button>
        ) : null}
      </div>
    );
  };

  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);
  const hasActiveFilter = Boolean(searchQuery.trim()) || statusFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-teal-200 bg-linear-to-r from-teal-50 via-white to-teal-50/60 p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-teal-700 uppercase">
            Customer Schedule
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Bookings
          </h1>
          <p className="text-sm text-slate-600">
            Track scheduled bookings, complete payments, download invoices, and
            join online sessions.
          </p>
        </div>

        <Link href="/providers" className="shrink-0">
          <Button
            type="button"
            className="gap-2 rounded-xl bg-teal-600 text-white hover:bg-teal-700"
          >
            <Plus className="size-4" />
            Book Service
          </Button>
        </Link>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            placeholder="..."
            aria-label="Search bookings by provider name or status"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 pl-9 pr-8"
          />
          {searchQuery ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-teal-600 text-white shadow-2xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-teal-200 hover:bg-teal-50/60 hover:text-teal-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content: Skeleton / Empty / Desktop Table + Mobile Cards */}
      {isLoading ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
            <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
          </div>
          <div className="divide-y divide-slate-100 p-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="flex items-center gap-4 py-3.5">
                <div className="size-10 shrink-0 animate-pulse rounded-full bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
                </div>
                <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      ) : Bookings.length === 0 ? (
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <Stethoscope className="size-7" />
            </span>
            <h2 className="text-lg font-semibold text-slate-900">
              No Bookings yet
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              You have no bookings yet — browse verified providers to book
              your first service.
            </p>
            <Link href="/providers" className="mt-2">
              <Button
                type="button"
                className="gap-2 rounded-xl bg-teal-600 text-white hover:bg-teal-700"
              >
                Book Service
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : filteredBookings.length === 0 ? (
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <Search className="size-8 text-slate-400" />
            <h2 className="text-base font-semibold text-slate-900">
              No matching Bookings on this page
            </h2>
            <p className="max-w-md text-xs text-slate-500">
              Try clearing your search text or selecting a different status tab.
            </p>
            {hasActiveFilter ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                }}
              >
                Reset Filter
              </Button>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Part A — Desktop Table Layout */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    <th className="px-5 py-3.5">Provider</th>
                    <th className="px-4 py-3.5">Schedule &amp; Mode</th>
                    <th className="px-4 py-3.5">Fee</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.map((appt) => {
                    const isPayOpen =
                      payPickerId === appt.id &&
                      appt.paymentStatus !== "Paid" &&
                      (appt.status === "Pending" ||
                        appt.status === "Confirmed");
                    const isReviewOpen =
                      reviewingId === appt.id &&
                      appt.status === "Completed" &&
                      !appt.hasReviewed;
                    const isOnlineConfirmed =
                      (appt.status === "Confirmed" ||
                        appt.status === "In-Progress") &&
                      appt.consultationMode === "Online";

                    return (
                      <Fragment key={appt.id}>
                        <tr className="transition-colors hover:bg-teal-50/40">
                          {/* Provider */}
                          <td className="px-5 py-4 align-top">
                            <div className="flex items-start gap-3">
                              <ProviderAvatar
                                name={appt.Provider?.name || "Service Provider"}
                                src={appt.Provider?.profileImage}
                                size="sm"
                              />
                              <div className="min-w-0 space-y-0.5">
                                {appt.Provider?.id ? (
                                  <Link
                                    href={`/providers/${appt.Provider.id}`}
                                    className="block truncate font-semibold text-slate-900 transition-colors hover:text-teal-700"
                                  >
                                    {appt.Provider.name}
                                  </Link>
                                ) : (
                                  <p className="truncate font-semibold text-slate-900">
                                    {appt.Provider?.name || "Assigned Provider"}
                                  </p>
                                )}
                                {appt.Provider?.category ? (
                                  <p className="text-xs font-medium text-teal-700">
                                    {appt.Provider.category}
                                  </p>
                                ) : null}
                                {appt.servicePackage ? (
                                  <span className="mt-1 inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                                    Package: {appt.servicePackage.name} (৳
                                    {appt.servicePackage.price.toLocaleString()})
                                  </span>
                                ) : null}
                                {appt.Provider?.clinic ||
                                appt.Provider?.location ? (
                                  <p className="flex items-center gap-1 text-[11px] text-slate-500">
                                    <Building2 className="size-3 shrink-0 text-slate-400" />
                                    <span className="truncate">
                                      {[
                                        appt.Provider?.clinic,
                                        appt.Provider?.location,
                                      ]
                                        .filter(Boolean)
                                        .join(" · ")}
                                    </span>
                                  </p>
                                ) : null}
                              </div>
                            </div>
                          </td>

                          {/* Schedule & Mode */}
                          <td className="px-4 py-4 align-top">
                            <div className="space-y-1.5">
                              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                                <CalendarClock className="size-3.5 text-teal-600" />
                                {formatDate(appt.date)}
                                <span className="text-slate-400">&bull;</span>
                                {appt.slotTime}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {appt.consultationMode ? (
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                                      appt.consultationMode === "Online"
                                        ? "border-sky-200 bg-sky-50 text-sky-700"
                                        : "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    }`}
                                  >
                                    {appt.consultationMode === "Online" ? (
                                      <Video className="size-3" />
                                    ) : (
                                      <MapPin className="size-3" />
                                    )}
                                    {appt.consultationMode === "Online"
                                      ? "Online"
                                      : "Offline"}
                                  </span>
                                ) : null}

                                {appt.status === "Pending" &&
                                appt.paymentStatus !== "Paid" ? (
                                  <HoldCountdownBadge
                                    holdExpiresAt={appt.holdExpiresAt}
                                  />
                                ) : null}
                              </div>

                              {appt.consultationMode &&
                              appt.consultationMode !== "Online" ? (
                                <p className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                                  <Building2 className="size-3 shrink-0 text-emerald-600" />
                                  Clinic:{" "}
                                  {[appt.Provider?.clinic, appt.Provider?.location]
                                    .filter(Boolean)
                                    .join(", ") || "..."}
                                </p>
                              ) : null}

                              {isOnlineConfirmed && !appt.meetingLink ? (
                                <p className="text-[11px] font-medium text-sky-700">
                                  Meeting link will be shared by the Provider
                                </p>
                              ) : null}
                            </div>
                          </td>

                          {/* Fee */}
                          <td className="whitespace-nowrap px-4 py-4 align-top">
                            <span className="font-bold text-slate-900 tabular-nums">
                              ৳{appt.consultationFee.toLocaleString()}
                            </span>
                          </td>

                          {/* Payment */}
                          <td className="px-4 py-4 align-top">
                            <div className="flex flex-col items-start gap-1">
                              {appt.paymentStatus !== "Paid" &&
                              appt.latestMfsPayment?.mfsStatus === "pending" ? (
                                <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                                  Payment Verification Pending
                                </span>
                              ) : (
                                <PaymentStatusBadge
                                  status={appt.paymentStatus}
                                />
                              )}
                              {appt.paymentStatus !== "Paid" &&
                              appt.latestMfsPayment?.mfsStatus === "pending" &&
                              appt.latestMfsPayment.mfsTransactionId ? (
                                <span className="font-mono text-[10px] text-slate-500">
                                  TrxID:{" "}
                                  {appt.latestMfsPayment.mfsTransactionId}
                                </span>
                              ) : null}
                              {appt.paymentStatus !== "Paid" &&
                              appt.latestMfsPayment?.mfsStatus === "rejected" ? (
                                <span className="max-w-44 text-[11px] font-medium text-rose-600">
                                  Rejected:{" "}
                                  {appt.latestMfsPayment.mfsRejectReason ||
                                    "Invalid TrxID"}
                                </span>
                              ) : null}
                            </div>
                          </td>

                          {/* Status */}
                          <td className="px-4 py-4 align-top">
                            <div className="flex flex-col items-start gap-1">
                              <BookingStatusBadge status={appt.status} />
                              {appt.attendance &&
                              appt.attendance !== "Not Marked" ? (
                                <AttendanceBadge attendance={appt.attendance} />
                              ) : null}
                              {appt.status === "Completed" &&
                              appt.hasReviewed ? (
                                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                                  <CheckCircle2 className="size-3" />
                                  Reviewed
                                </span>
                              ) : null}
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="px-5 py-4 align-top text-right">
                            {renderActionButtons(appt)}
                          </td>
                        </tr>

                        {isPayOpen || isReviewOpen ? (
                          <tr className="bg-slate-50/70">
                            <td colSpan={6} className="px-5 py-3.5">
                              {isPayOpen
                                ? renderPayDrawer(appt)
                                : renderReviewDrawer(appt)}
                            </td>
                          </tr>
                        ) : null}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Part D — Mobile / Tablet Responsive Cards */}
          <div className="space-y-3 lg:hidden">
            {filteredBookings.map((appt) => {
              const isPayOpen =
                payPickerId === appt.id &&
                appt.paymentStatus !== "Paid" &&
                (appt.status === "Pending" || appt.status === "Confirmed");
              const isReviewOpen =
                reviewingId === appt.id &&
                appt.status === "Completed" &&
                !appt.hasReviewed;
              const isOnlineConfirmed =
                (appt.status === "Confirmed" ||
                  appt.status === "In-Progress") &&
                appt.consultationMode === "Online";

              return (
                <Card
                  key={appt.id}
                  className="rounded-2xl border-slate-200 bg-white shadow-xs"
                >
                  <CardContent className="space-y-3.5 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <ProviderAvatar
                          name={appt.Provider?.name || "Service Provider"}
                          src={appt.Provider?.profileImage}
                          size="md"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {appt.Provider?.name || "Assigned Provider"}
                          </p>
                          {appt.Provider?.category ? (
                            <p className="text-xs font-medium text-teal-700">
                              {appt.Provider.category}
                            </p>
                          ) : null}
                          {appt.Provider?.clinic || appt.Provider?.location ? (
                            <p className="truncate text-[11px] text-slate-500">
                              {[appt.Provider?.clinic, appt.Provider?.location]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <span className="shrink-0 text-sm font-bold text-teal-700 tabular-nums">
                        ৳{appt.consultationFee.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-y border-slate-100 py-2.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                        <CalendarClock className="size-3.5 text-teal-600" />
                        {formatDate(appt.date)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                        <Clock className="size-3.5 text-teal-600" />
                        {appt.slotTime}
                      </span>
                      {appt.consultationMode ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                            appt.consultationMode === "Online"
                              ? "border-sky-200 bg-sky-50 text-sky-700"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {appt.consultationMode === "Online" ? (
                            <Video className="size-3" />
                          ) : (
                            <MapPin className="size-3" />
                          )}
                          {appt.consultationMode === "Online"
                            ? "Online"
                            : "Offline"}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <BookingStatusBadge status={appt.status} />
                      {appt.attendance && appt.attendance !== "Not Marked" ? (
                        <AttendanceBadge attendance={appt.attendance} />
                      ) : null}
                      {appt.paymentStatus !== "Paid" &&
                      appt.latestMfsPayment?.mfsStatus === "pending" ? (
                        <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          Payment Verification Pending
                        </span>
                      ) : (
                        <PaymentStatusBadge status={appt.paymentStatus} />
                      )}
                      {appt.status === "Pending" &&
                      appt.paymentStatus !== "Paid" &&
                      appt.latestMfsPayment?.mfsStatus !== "pending" ? (
                        <HoldCountdownBadge
                          holdExpiresAt={appt.holdExpiresAt}
                        />
                      ) : null}
                      {appt.status === "Completed" && appt.hasReviewed ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          <CheckCircle2 className="size-3" />
                          Reviewed
                        </span>
                      ) : null}
                    </div>

                    {appt.paymentStatus !== "Paid" &&
                    appt.latestMfsPayment?.mfsStatus === "rejected" ? (
                      <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                        Payment rejected:{" "}
                        {appt.latestMfsPayment.mfsRejectReason ||
                          "Please submit a valid TrxID."}
                      </p>
                    ) : null}

                    {isOnlineConfirmed && !appt.meetingLink ? (
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700">
                        <Video className="size-3.5" />
                        Meeting link will be shared by the Provider
                      </p>
                    ) : null}

                    <div className="pt-1">{renderActionButtons(appt)}</div>

                    {isPayOpen ? renderPayDrawer(appt) : null}
                    {isReviewOpen ? renderReviewDrawer(appt) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Part B — Pagination Footer (Items per page 10/20 + Total + Prev/Next) */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-xs text-slate-600 shadow-xs sm:flex-row">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                Showing <strong className="text-slate-900">{startItem}</strong>
                &ndash;
                <strong className="text-slate-900">{endItem}</strong> of{" "}
                <strong className="text-slate-900">{totalItems}</strong>{" "}
                Bookings
              </span>

              <div className="flex items-center gap-1.5">
                <label htmlFor="appt-page-size" className="text-slate-500">
                  Per page:
                </label>
                <select
                  id="appt-page-size"
                  value={pageSize}
                  onChange={(e) => {
                    const nextSize = Number(e.target.value) === 20 ? 20 : 10;
                    setPageSize(nextSize);
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800 outline-none focus:border-teal-500"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 gap-1 rounded-lg px-2.5 text-xs"
              >
                <ChevronLeft className="size-3.5" />
                Previous
              </Button>
              <span className="px-1.5 font-medium text-slate-700">
                Page {page} of {Math.max(1, totalPages)}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="h-8 gap-1 rounded-lg px-2.5 text-xs"
              >
                Next
                <ChevronRight className="size-3.5" />
              </Button>
            </div>
          </div>
        </>
      )}

      <JitsiVideoModal
        open={Boolean(activeVideoAppt)}
        meetingLink={
          activeVideoAppt?.meetingLink ||
          (activeVideoAppt
            ? `https://meet.jit.si/HomeFix-${activeVideoAppt.id}`
            : "")
        }
        participantName={user?.name}
        title={`Video Call — ${activeVideoAppt?.Provider?.name || "Provider"}`}
        onClose={() => setActiveVideoAppt(null)}
      />
    </div>
  );
}
