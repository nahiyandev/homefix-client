"use client";

import { useEffect, useMemo, useState } from "react";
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
  Loader2,
  MapPin,
  Phone,
  Star,
  Stethoscope,
  Video,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { HoldCountdownBadge } from "@/components/dashboard/HoldCountdownBadge";
import {
  AppointmentStatusBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { DoctorAvatar } from "@/components/doctors/DoctorAvatar";
import { GatewaySelector } from "@/components/payments/GatewaySelector";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ApiError, appointmentApi, paymentApi, reviewApi } from "@/lib/api";
import type { Appointment, PaymentGateway } from "@/types/auth";

const PAGE_SIZE = 10;

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payPickerId, setPayPickerId] = useState<string | null>(null);
  const [selectedGateway, setSelectedGateway] =
    useState<PaymentGateway>("stripe");
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<
    string | null
  >(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewFeedback, setReviewFeedback] = useState<string>("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;

    const loadAppointments = async () => {
      setIsLoading(true);
      try {
        const res = await appointmentApi.mine({ page, pageSize: PAGE_SIZE });
        if (active) {
          setAppointments(res.data);
          setTotalItems(res.pagination.totalItems);
          setTotalPages(res.pagination.totalPages);
          setHasNext(res.pagination.hasNext);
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
  }, [page]);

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

  const handlePayNow = async (
    appointmentId: string,
    gateway: PaymentGateway
  ) => {
    setPayingId(appointmentId);
    try {
      const payment = await paymentApi.initiate(appointmentId, gateway);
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

  const openReviewForm = (appointmentId: string) => {
    setReviewingId((prev) => (prev === appointmentId ? null : appointmentId));
    setReviewRating(5);
    setReviewFeedback("");
  };

  const handleSubmitReview = async (appointmentId: string) => {
    if (reviewFeedback.trim().length < 3) {
      toast.error("Please write a short feedback note before submitting.");
      return;
    }

    setSubmittingReview(true);
    try {
      await reviewApi.create({
        appointmentId,
        rating: reviewRating,
        feedback: reviewFeedback.trim(),
      });

      setAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId ? { ...item, hasReviewed: true } : item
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

  const renderAppointmentCard = (appointment: Appointment, canCancel: boolean) => {
    const isCancelling = cancellingId === appointment.id;
    const isPaying = payingId === appointment.id;
    const isDownloading = downloadingInvoiceId === appointment.id;
    const canPay =
      (appointment.status === "Pending" ||
        appointment.status === "Confirmed") &&
      appointment.paymentStatus !== "Paid";
    const canDownloadInvoice = appointment.paymentStatus === "Paid";
    const canLeaveReview =
      appointment.status === "Completed" && !appointment.hasReviewed;
    const isOnlineConfirmed =
      appointment.status === "Confirmed" &&
      appointment.consultationMode === "Online";
    const isReviewOpen = reviewingId === appointment.id;

    return (
      <Card
        key={appointment.id}
        className="border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-sm"
      >
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
                  {appointment.status === "Pending" &&
                  appointment.paymentStatus !== "Paid" ? (
                    <HoldCountdownBadge
                      holdExpiresAt={appointment.holdExpiresAt}
                    />
                  ) : null}
                  {appointment.consultationMode ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        appointment.consultationMode === "Online"
                          ? "border-sky-200 bg-sky-50 text-sky-700"
                          : "border-slate-200 bg-slate-50 text-slate-600"
                      }`}
                    >
                      {appointment.consultationMode === "Online" ? (
                        <Video className="size-3" />
                      ) : null}
                      {appointment.consultationMode}
                    </span>
                  ) : null}
                  {appointment.status === "Completed" &&
                  appointment.hasReviewed ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      <CheckCircle2 className="size-3" />
                      Reviewed
                    </span>
                  ) : null}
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
                  {appointment.consultationMode === "In-Person" &&
                  appointment.doctor?.location ? (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="size-3.5 text-teal-600" />
                      {appointment.doctor.location}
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
                  {appointment.contactPhone ? (
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Phone className="size-3 text-teal-600" />
                      {appointment.contactPhone}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {canCancel ||
            canPay ||
            canDownloadInvoice ||
            canLeaveReview ||
            (isOnlineConfirmed && appointment.meetingLink) ? (
              <div className="flex flex-wrap shrink-0 items-center gap-2 sm:self-center">
                {isOnlineConfirmed && appointment.meetingLink ? (
                  <a
                    href={appointment.meetingLink}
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
                {canLeaveReview ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openReviewForm(appointment.id)}
                    className="gap-1.5 border-amber-200 text-amber-800 hover:bg-amber-50"
                  >
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    {isReviewOpen ? "Close Review" : "Leave a Review"}
                  </Button>
                ) : null}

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
                    onClick={() => {
                      setSelectedGateway("stripe");
                      setPayPickerId((prev) =>
                        prev === appointment.id ? null : appointment.id
                      );
                    }}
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
                        {payPickerId === appointment.id
                          ? "Close Payment"
                          : "Pay Now"}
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
          </div>

          {/* Confirmed Online appointment without Meet link yet */}
          {isOnlineConfirmed && !appointment.meetingLink ? (
            <div className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs font-medium text-sky-800">
              <Video className="size-4 shrink-0 text-sky-600" />
              Meeting link will be shared by the doctor
            </div>
          ) : null}

          {appointment.reason || appointment.medicalHistory ? (
            <div className="space-y-1 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-600">
              {appointment.reason ? (
                <p>
                  <strong className="font-semibold text-slate-800">
                    Reason:
                  </strong>{" "}
                  {appointment.reason}
                </p>
              ) : null}
              {appointment.medicalHistory ? (
                <p>
                  <strong className="font-semibold text-slate-800">
                    Medical History:
                  </strong>{" "}
                  {appointment.medicalHistory}
                </p>
              ) : null}
            </div>
          ) : null}

          {canPay && payPickerId === appointment.id ? (
            <div className="space-y-3 rounded-xl border border-teal-100 bg-teal-50/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label className="text-sm font-semibold text-slate-900">
                  Choose payment gateway for ৳
                  {appointment.consultationFee.toLocaleString()}
                </Label>
              </div>
              <GatewaySelector
                value={selectedGateway}
                onChange={setSelectedGateway}
                disabled={isPaying}
                compact
              />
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
                  onClick={() =>
                    void handlePayNow(appointment.id, selectedGateway)
                  }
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
                      Pay with{" "}
                      {selectedGateway === "stripe" ? "Stripe" : "SSLCommerz"}
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : null}

          {isReviewOpen ? (
            <div className="space-y-3 rounded-xl border border-teal-100 bg-teal-50/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label className="text-sm font-semibold text-slate-900">
                  Rate your consultation with{" "}
                  {appointment.doctor?.name || "this specialist"}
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
                  <span className="ml-1 text-xs font-medium text-slate-600">
                    {reviewRating} / 5
                  </span>
                </div>
              </div>

              <textarea
                rows={3}
                placeholder="Share your experience with this specialist..."
                value={reviewFeedback}
                onChange={(e) => setReviewFeedback(e.target.value)}
                disabled={submittingReview}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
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
                  onClick={() => void handleSubmitReview(appointment.id)}
                  className="gap-1.5"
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
                No completed or cancelled appointments on this page.
              </div>
            )}
          </section>

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="gap-1"
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <span className="px-2 text-xs text-slate-600">
                Page {page} of {totalPages} ({totalItems} total)
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="gap-1"
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
