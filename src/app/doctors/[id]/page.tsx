"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  BriefcaseMedical,
  Building2,
  CalendarClock,
  CalendarDays,
  Clock,
  CreditCard,
  FileBadge,
  Heart,
  Loader2,
  MapPin,
  MessageSquareText,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/components/dashboard/StatusBadge";
import { DoctorAvatar } from "@/components/doctors/DoctorAvatar";
import { GatewaySelector } from "@/components/payments/GatewaySelector";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { ApiError, appointmentApi, doctorApi, paymentApi } from "@/lib/api";
import type {
  Doctor,
  DoctorReview,
  PaymentGateway,
  PublicDoctorSlot,
} from "@/types/auth";

export default function DoctorProfilePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { isSaved, toggleWishlist, togglingId } = useWishlist();
  const doctorId = typeof params?.id === "string" ? params.id : "";

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [reviews, setReviews] = useState<DoctorReview[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(doctorId));
  const [error, setError] = useState<string | null>(
    doctorId ? null : "Specialist not found."
  );

  // Booking slot state
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [slots, setSlots] = useState<PublicDoctorSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [reason, setReason] = useState("");
  const [gateway, setGateway] = useState<PaymentGateway>("stripe");
  const [submittingBooking, setSubmittingBooking] = useState(false);

  const loadSlotsForDate = useCallback(
    async (dateStr: string) => {
      if (!doctorId || !dateStr) return;
      setLoadingSlots(true);
      try {
        const res = await doctorApi.slots(doctorId, dateStr);
        setAvailableDates(res.availableDates);
        setSlots(res.slots);
        setSelectedSlotId((prev) =>
          res.slots.some((s) => s.id === prev && !s.booked) ? prev : ""
        );
      } catch (err) {
        toast.error(
          err instanceof ApiError
            ? err.message
            : "Failed to load slots for this date."
        );
      } finally {
        setLoadingSlots(false);
      }
    },
    [doctorId]
  );

  useEffect(() => {
    if (!doctorId) {
      return;
    }

    let active = true;

    const loadDoctorAndDates = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [doctorRes, slotsRes, reviewsRes] = await Promise.all([
          doctorApi.getById(doctorId),
          doctorApi.slots(doctorId),
          doctorApi.reviews(doctorId),
        ]);

        if (!active) return;

        setDoctor(doctorRes.doctor);
        setReviews(reviewsRes.reviews);
        setAvailableDates(slotsRes.availableDates);

        if (slotsRes.availableDates.length > 0) {
          const firstDate = slotsRes.availableDates[0];
          setSelectedDate(firstDate);
          setSlots(
            slotsRes.slots.filter((s) => s.date.slice(0, 10) === firstDate)
          );
        } else {
          setSelectedDate("");
          setSlots([]);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Could not load specialist profile."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadDoctorAndDates();

    return () => {
      active = false;
    };
  }, [doctorId]);

  const handleDateChange = (dateStr: string) => {
    setSelectedDate(dateStr);
    setSelectedSlotId("");
    void loadSlotsForDate(dateStr);
  };

  const selectedSlot = slots.find((s) => s.id === selectedSlotId) ?? null;

  const handleBookAndPay = async () => {
    if (!doctor) return;

    if (!user) {
      toast.info("Please sign in as a patient to book a consultation.");
      router.push("/login");
      return;
    }

    if (user.role !== "patient") {
      toast.error("Only patient accounts can book consultations.");
      return;
    }

    if (!selectedDate || !selectedSlot) {
      toast.error("Please select an available date and time slot.");
      return;
    }

    setSubmittingBooking(true);
    try {
      const booking = await appointmentApi.create({
        doctorId: doctor.id,
        date: selectedDate,
        slotId: selectedSlot.id,
        ...(reason.trim() ? { reason: reason.trim() } : {}),
      });

      toast.success(
        gateway === "stripe"
          ? "Slot reserved! Redirecting to Stripe Checkout..."
          : "Slot reserved! Redirecting to SSLCommerz checkout..."
      );

      try {
        const payment = await paymentApi.initiate(
          booking.appointment.id,
          gateway
        );
        window.location.assign(payment.gatewayUrl);
      } catch (payError) {
        const payMsg =
          payError instanceof ApiError
            ? payError.message
            : "Could not start payment session. You can retry from My Appointments.";
        toast.error(payMsg);
        await loadSlotsForDate(selectedDate);
        setSubmittingBooking(false);
      }
    } catch (bookError) {
      if (bookError instanceof ApiError && bookError.status === 409) {
        toast.error("This slot was just booked, please choose another");
        await loadSlotsForDate(selectedDate);
      } else {
        toast.error(
          bookError instanceof ApiError
            ? bookError.message
            : "Failed to book this slot. Please try again."
        );
      }
      setSubmittingBooking(false);
    }
  };

  return (
    <main className="flex-1 bg-slate-50/60 py-10">
      <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
        <Link
          href="/doctors"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800"
        >
          <ArrowLeft className="size-4" />
          Back to All Specialists
        </Link>

        {isLoading ? (
          <Card className="border-slate-200 bg-white">
            <CardContent className="animate-pulse space-y-6 p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="size-24 rounded-full bg-slate-200" />
                <div className="flex-1 space-y-3">
                  <div className="h-6 w-56 rounded bg-slate-200" />
                  <div className="h-4 w-36 rounded bg-slate-100" />
                  <div className="h-4 w-48 rounded bg-slate-100" />
                </div>
              </div>
              <div className="space-y-2.5">
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-4 w-5/6 rounded bg-slate-100" />
              </div>
            </CardContent>
          </Card>
        ) : error || !doctor ? (
          <Card className="border-slate-200 bg-white">
            <CardContent className="flex flex-col items-center gap-3 p-12 text-center">
              <Stethoscope className="size-8 text-teal-600" />
              <h1 className="text-xl font-semibold text-slate-900">
                {error || "Specialist not found"}
              </h1>
              <p className="text-sm text-slate-600">
                This profile may not exist or is pending verification.
              </p>
              <Link href="/doctors" className="mt-2">
                <Button type="button">Browse Verified Specialists</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="overflow-hidden border-slate-200 bg-white shadow-sm">
              <div className="border-b border-teal-100 bg-linear-to-r from-teal-50/80 via-white to-teal-50/40 p-6 sm:p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <DoctorAvatar
                      name={doctor.name}
                      src={doctor.profileImage}
                      size="xl"
                    />

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                          {doctor.name}
                        </h1>
                        {doctor.isVerified ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                            <BadgeCheck className="size-3.5 text-teal-600" />
                            Verified Specialist
                          </span>
                        ) : null}
                      </div>

                      {doctor.department ? (
                        <p className="text-sm font-medium text-teal-700">
                          {doctor.department}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          {doctor.reviewCount > 0 &&
                          doctor.averageRating !== null ? (
                            <>
                              <Star className="size-4 fill-amber-400 text-amber-400" />
                              <strong className="text-slate-900">
                                {doctor.averageRating.toFixed(1)}
                              </strong>
                              <span>
                                ({doctor.reviewCount}{" "}
                                {doctor.reviewCount === 1
                                  ? "review"
                                  : "reviews"}
                                )
                              </span>
                            </>
                          ) : (
                            <span className="text-slate-500">
                              No ratings yet
                            </span>
                          )}
                        </span>

                        <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          <FileBadge className="size-3.5 text-teal-600" />
                          BMDC: {doctor.licenseNumber || "..."}
                        </span>

                        <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          <BriefcaseMedical className="size-3.5 text-teal-600" />
                          Experience:{" "}
                          {typeof doctor.experienceYears === "number"
                            ? `${doctor.experienceYears} ${doctor.experienceYears === 1 ? "year" : "years"}`
                            : "..."}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-2 rounded-xl border border-teal-100 bg-white px-5 py-4 shadow-xs sm:items-end">
                    <span className="text-xs uppercase tracking-wide text-slate-500">
                      Consultation Fee
                    </span>
                    <span className="text-2xl font-bold text-teal-700">
                      {typeof doctor.consultationFee === "number"
                        ? `৳${doctor.consultationFee.toLocaleString()}`
                        : "Contact clinic"}
                    </span>
                    <div className="mt-1 flex items-center gap-2">
                      {user?.role === "patient" ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={togglingId === doctor.id}
                          onClick={() => void toggleWishlist(doctor)}
                          className={`gap-1.5 ${
                            isSaved(doctor.id)
                              ? "border-rose-200 bg-rose-50 text-rose-600"
                              : ""
                          }`}
                        >
                          <Heart
                            className={`size-4 ${
                              isSaved(doctor.id)
                                ? "fill-rose-500 text-rose-500"
                                : ""
                            }`}
                          />
                          {isSaved(doctor.id) ? "Saved" : "Save"}
                        </Button>
                      ) : null}
                      <a href="#book-slot">
                        <Button type="button" size="sm" className="gap-1.5">
                          <CalendarClock className="size-4" />
                          Select a Slot
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <CardContent className="space-y-6 p-6 sm:p-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                    <Building2 className="mt-0.5 size-5 shrink-0 text-teal-600" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Primary Clinic
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-slate-900">
                        {doctor.clinic || "..."}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-teal-600" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Location
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-slate-900">
                        {doctor.location || "..."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="text-lg font-semibold text-slate-900">
                    About {doctor.name}
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                    {doctor.bio ||
                      "Verified medical specialist available on SafeCare for structured consultations and follow-up care."}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Slot Booking Card */}
            <Card
              id="book-slot"
              className="scroll-mt-24 border-slate-200 bg-white shadow-sm"
            >
              <CardHeader className="border-b border-slate-100 pb-4">
                <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                  <CalendarDays className="size-5 text-teal-600" />
                  Book a Consultation Slot
                </CardTitle>
                <CardDescription>
                  Select an available date, time slot, and payment gateway
                  (Stripe or SSLCommerz) to confirm your appointment.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6 pt-6">
                {availableDates.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center">
                    <CalendarClock className="mx-auto size-8 text-slate-400" />
                    <p className="mt-2 text-sm font-medium text-slate-800">
                      No upcoming slots published yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      This specialist has not opened upcoming consultation
                      slots yet. Please check back soon or browse other
                      specialists.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Step 1: Date selection (future dates with slots only) */}
                    <div className="space-y-2.5">
                      <Label>1. Choose an Available Date</Label>
                      <div className="flex flex-wrap gap-2">
                        {availableDates.map((dateStr) => {
                          const isActive = dateStr === selectedDate;
                          return (
                            <button
                              key={dateStr}
                              type="button"
                              onClick={() => handleDateChange(dateStr)}
                              disabled={submittingBooking}
                              className={`rounded-xl border px-4 py-2 text-sm font-medium transition-all ${
                                isActive
                                  ? "border-teal-600 bg-teal-600 text-white shadow-xs"
                                  : "border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:bg-teal-50/50"
                              }`}
                            >
                              {formatDate(dateStr)}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Step 2: Slot selection */}
                    <div className="space-y-2.5">
                      <Label>
                        2. Pick a Time Slot ({formatDate(selectedDate)})
                      </Label>

                      {loadingSlots ? (
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {Array.from({ length: 3 }).map((_, idx) => (
                            <div
                              key={idx}
                              className="h-20 animate-pulse rounded-xl bg-slate-100"
                            />
                          ))}
                        </div>
                      ) : slots.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-sm text-slate-500">
                          No slots available on this date.
                        </p>
                      ) : (
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {slots.map((slot) => {
                            const isSelected = slot.id === selectedSlotId;
                            return (
                              <button
                                key={slot.id}
                                type="button"
                                disabled={slot.booked || submittingBooking}
                                onClick={() => setSelectedSlotId(slot.id)}
                                className={`flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-all ${
                                  slot.booked
                                    ? "cursor-not-allowed border-slate-200 bg-slate-100/90 text-slate-400 opacity-75"
                                    : isSelected
                                      ? "border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20"
                                      : "border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/30"
                                }`}
                              >
                                <div className="flex w-full items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                                    <Clock className="size-3.5 text-teal-600" />
                                    {slot.startTime} – {slot.endTime}
                                  </span>
                                  {slot.booked ? (
                                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                                      Booked
                                    </span>
                                  ) : null}
                                </div>

                                <div className="flex w-full items-center justify-between text-xs text-slate-600">
                                  <span className="inline-flex items-center gap-1">
                                    {slot.mode === "Online" ? (
                                      <Video className="size-3.5 text-teal-600" />
                                    ) : (
                                      <Building2 className="size-3.5 text-teal-600" />
                                    )}
                                    {slot.mode}
                                  </span>
                                  <span className="font-semibold text-teal-800">
                                    ৳{slot.fee.toLocaleString()}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Step 3: Optional reason + Book & Pay */}
                    <div className="space-y-4 border-t border-slate-100 pt-5">
                      <div className="space-y-1.5">
                        <Label htmlFor="booking-reason">
                          Reason for Visit{" "}
                          <span className="font-normal text-slate-500">
                            (optional)
                          </span>
                        </Label>
                        <Input
                          id="booking-reason"
                          type="text"
                          placeholder="Brief symptoms or consultation topic..."
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          disabled={submittingBooking}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>3. Choose Payment Gateway</Label>
                        <GatewaySelector
                          value={gateway}
                          onChange={setGateway}
                          disabled={submittingBooking}
                        />
                      </div>

                      <div className="flex flex-col justify-between gap-4 rounded-xl border border-teal-100 bg-teal-50/40 p-4 sm:flex-row sm:items-center">
                        <div className="text-sm">
                          {selectedSlot ? (
                            <>
                              <p className="font-semibold text-slate-900">
                                {formatDate(selectedDate)} at{" "}
                                {selectedSlot.startTime} ({selectedSlot.mode})
                              </p>
                              <p className="text-xs text-slate-600">
                                Total payable via{" "}
                                {gateway === "stripe"
                                  ? "Stripe (Test mode)"
                                  : "SSLCommerz"}
                                :{" "}
                                <strong className="text-teal-800">
                                  ৳{selectedSlot.fee.toLocaleString()}
                                </strong>
                              </p>
                            </>
                          ) : (
                            <p className="text-slate-600">
                              Select an available slot above to proceed to
                              payment.
                            </p>
                          )}
                        </div>

                        <Button
                          type="button"
                          size="lg"
                          disabled={!selectedSlot || submittingBooking}
                          onClick={handleBookAndPay}
                          className="gap-2"
                        >
                          {submittingBooking ? (
                            <>
                              <Loader2 className="size-4 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <CreditCard className="size-4" />
                              Book &amp; Pay
                            </>
                          )}
                        </Button>
                      </div>

                      <p className="text-xs text-slate-500">
                        Complete payment within 30 minutes of booking, otherwise
                        the reserved slot will be automatically released.
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Patient Reviews Card */}
            <Card
              id="patient-reviews"
              className="border-slate-200 bg-white shadow-sm"
            >
              <CardHeader className="border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                      <MessageSquareText className="size-5 text-teal-600" />
                      Patient Reviews
                    </CardTitle>
                    <CardDescription>
                      Verified feedback submitted by patients after completed
                      consultations.
                    </CardDescription>
                  </div>
                  {doctor.reviewCount > 0 && doctor.averageRating !== null ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      {doctor.averageRating.toFixed(1)} ({doctor.reviewCount}{" "}
                      {doctor.reviewCount === 1 ? "review" : "reviews"})
                    </span>
                  ) : null}
                </div>
              </CardHeader>

              <CardContent className="pt-6">
                {reviews.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center">
                    <Star className="mx-auto size-8 text-slate-300" />
                    <p className="mt-2 text-sm font-medium text-slate-800">
                      No ratings yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Ratings and feedback will appear here once patients review
                      completed consultations with {doctor.name}.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div
                        key={review.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {review.patientName}
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatDate(review.createdAt)}
                            </p>
                          </div>
                          <div
                            aria-label={`${review.rating} out of 5 stars`}
                            className="flex items-center gap-0.5"
                          >
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <Star
                                key={idx}
                                className={`size-4 ${
                                  idx < review.rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-300"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                          {review.feedback}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </main>
  );
}
