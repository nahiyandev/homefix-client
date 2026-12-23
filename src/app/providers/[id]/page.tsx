"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  FileBadge,
  Heart,
  Loader2,
  MapPin,
  MessageSquareText,
  Package,
  ShieldCheck,
  Star,
  Video,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/components/dashboard/StatusBadge";
import { AvailabilityCalendar } from "@/components/Providers/AvailabilityCalendar";
import {
  formatPaymentMethodLabel,
  GatewaySelector,
  isMfsGateway,
  isValidMfsSenderNumber,
  MfsPaymentFields,
  usePublicPaymentSettings,
} from "@/components/payments/GatewaySelector";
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
import { useLanguage } from "@/context/LanguageContext";
import { useWishlist } from "@/context/WishlistContext";
import {
  ApiError,
  BookingApi,
  ProviderApi,
  getSlotsStreamUrl,
  paymentApi,
} from "@/lib/api";
import type {
  Provider,
  ProviderReview,
  PaymentGateway,
  PublicProviderSlot,
  ServicePackage,
} from "@/types/auth";

const getInitials = (name: string): string => {
  const cleaned = name.trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "HF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export default function ProviderProfilePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { isSaved, toggleWishlist, togglingId } = useWishlist();
  const { t } = useLanguage();
  const ProviderId = typeof params?.id === "string" ? params.id : "";

  const [Provider, setProvider] = useState<Provider | null>(null);
  const [reviews, setReviews] = useState<ProviderReview[]>([]);
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(Boolean(ProviderId));
  const [error, setError] = useState<string | null>(
    ProviderId ? null : "Provider not found."
  );
  const [failedImageSrc, setFailedImageSrc] = useState<string | null>(null);

  // Booking slot state
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [slots, setSlots] = useState<PublicProviderSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [contactPhone, setContactPhone] = useState("");
  const [reason, setReason] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [formErrors, setFormErrors] = useState<{
    contactPhone?: string;
    reason?: string;
  }>({});
  const [gateway, setGateway] = useState<PaymentGateway>("stripe");
  const [mfsTrxId, setMfsTrxId] = useState("");
  const [mfsSenderNumber, setMfsSenderNumber] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [calendarRefreshSignal, setCalendarRefreshSignal] = useState(0);
  const { settings: paymentSettings } = usePublicPaymentSettings();

  const loadSlotsForDate = useCallback(
    async (dateStr: string) => {
      if (!ProviderId || !dateStr) return;
      setLoadingSlots(true);
      try {
        const res = await ProviderApi.slots(ProviderId, dateStr);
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
    [ProviderId]
  );

  useEffect(() => {
    if (!ProviderId) {
      return;
    }

    let active = true;

    const loadProviderAndDates = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [ProviderRes, slotsRes, reviewsRes, packagesRes] =
          await Promise.all([
            ProviderApi.getById(ProviderId),
            ProviderApi.slots(ProviderId),
            ProviderApi.reviews(ProviderId),
            ProviderApi.packages(ProviderId).catch(() => ({
              status: "ok" as const,
              packages: [],
            })),
          ]);

        if (!active) return;

        setProvider(ProviderRes.Provider);
        setReviews(reviewsRes.reviews);
        setPackages(packagesRes.packages || []);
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
              : "Could not load provider profile."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadProviderAndDates();

    return () => {
      active = false;
    };
  }, [ProviderId]);

  // Real-time slot updates via SSE with 30-second fallback polling
  useEffect(() => {
    if (!ProviderId) return;

    const refreshCurrentSlots = () => {
      setCalendarRefreshSignal((n) => n + 1);
      if (selectedDate) {
        void ProviderApi
          .slots(ProviderId, selectedDate)
          .then((res) => {
            setAvailableDates(res.availableDates);
            setSlots(res.slots);
            setSelectedSlotId((prev) =>
              res.slots.some((s) => s.id === prev && !s.booked) ? prev : ""
            );
          })
          .catch(() => {
            // Silent background refresh
          });
      }
    };

    let eventSource: EventSource | null = null;
    if (typeof window !== "undefined" && "EventSource" in window) {
      try {
        eventSource = new EventSource(getSlotsStreamUrl(ProviderId));
        eventSource.addEventListener("slot_update", () => {
          refreshCurrentSlots();
        });
      } catch {
        eventSource = null;
      }
    }

    const fallbackInterval = window.setInterval(refreshCurrentSlots, 30_000);

    return () => {
      window.clearInterval(fallbackInterval);
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [ProviderId, selectedDate]);

  const handleDateChange = (dateStr: string) => {
    setSelectedDate(dateStr);
    setSelectedSlotId("");
    void loadSlotsForDate(dateStr);
  };

  const selectedSlot = slots.find((s) => s.id === selectedSlotId) ?? null;
  const selectedPackage =
    packages.find((p) => p.id === selectedPackageId) ?? null;
  const effectiveBookingAmount = selectedPackage
    ? selectedPackage.price
    : selectedSlot?.fee ?? Provider?.consultationFee ?? 0;

  const isValidBdPhone = (value: string): boolean => {
    const compact = value.replace(/[\s-]/g, "").trim();
    return /^\+880(?:0?1[3-9]\d{8})$/.test(compact);
  };

  const hasValidDetails =
    isValidBdPhone(contactPhone) && reason.trim().length >= 3;

  // Part E.3 — Booking 3-step progress indicator state
  const currentStep = !selectedSlot
    ? 1
    : submittingBooking || hasValidDetails
      ? 3
      : 2;

  const handleBookAndPay = async () => {
    if (!Provider) return;

    if (!user) {
      toast.info("Please sign in as a customer to book a service.");
      router.push("/login");
      return;
    }

    if (user.role !== "Customer") {
      toast.error("Only customer accounts can book home services.");
      return;
    }

    if (!selectedDate || !selectedSlot) {
      toast.error("Please select an available date and time slot.");
      return;
    }

    const nextErrors: { contactPhone?: string; reason?: string } = {};
    const cleanedPhone = contactPhone.replace(/[\s-]/g, "").trim();
    if (!cleanedPhone) {
      nextErrors.contactPhone = "Contact phone number is required.";
    } else if (!isValidBdPhone(cleanedPhone)) {
      nextErrors.contactPhone =
        "Enter a valid Bangladeshi phone starting with +880 (e.g. +8801712345678).";
    }

    const cleanedReason = reason.trim();
    if (!cleanedReason || cleanedReason.length < 3) {
      nextErrors.reason =
        "Please describe the service you need (min 3 characters).";
    }

    if (nextErrors.contactPhone || nextErrors.reason) {
      setFormErrors(nextErrors);
      toast.error("Please complete the required contact phone and reason fields.");
      return;
    }

    const mfsSelected = isMfsGateway(gateway);
    const cleanedTrxId = mfsTrxId.trim();
    const cleanedSender = mfsSenderNumber.replace(/[\s-]/g, "").trim();

    if (mfsSelected) {
      if (cleanedTrxId.length < 4) {
        toast.error("Please enter a valid Transaction ID (TrxID).");
        return;
      }
      if (!isValidMfsSenderNumber(cleanedSender)) {
        toast.error(
          `Please enter your 11-digit ${formatPaymentMethodLabel(gateway)} number (01XXXXXXXXX).`
        );
        return;
      }
    }

    setFormErrors({});
    setSubmittingBooking(true);
    try {
      const booking = await BookingApi.create({
        ProviderId: Provider.id,
        date: selectedDate,
        slotId: selectedSlot.id,
        ...(selectedPackage ? { packageId: selectedPackage.id } : {}),
        contactPhone: cleanedPhone,
        reason: cleanedReason,
        ...(medicalHistory.trim()
          ? { medicalHistory: medicalHistory.trim() }
          : {}),
      });

      if (mfsSelected) {
        try {
          await paymentApi.initiateMfs({
            BookingId: booking.Booking.id,
            gateway,
            trxId: cleanedTrxId,
            senderNumber: cleanedSender,
          });
          toast.success(
            `${formatPaymentMethodLabel(gateway)} payment confirmed! Your booking is now Confirmed.`
          );
          router.push("/dashboard/customer/bookings");
          return;
        } catch (mfsError) {
          toast.error(
            mfsError instanceof ApiError
              ? mfsError.message
              : "Slot reserved, but payment confirmation failed. Please retry from My Bookings."
          );
          await loadSlotsForDate(selectedDate);
          setSubmittingBooking(false);
          return;
        }
      }

      toast.success("Slot reserved! Redirecting to Stripe Checkout...");

      try {
        const payment = await paymentApi.initiate(
          booking.Booking.id,
          gateway
        );
        window.location.assign(payment.gatewayUrl);
      } catch (payError) {
        const payMsg =
          payError instanceof ApiError
            ? payError.message
            : "Could not start payment session. You can retry from My Bookings.";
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

  const hasPhoto = Boolean(
    Provider?.profileImage && Provider.profileImage !== failedImageSrc
  );

  const bookingSteps = [
    { number: 1, label: "Select Slot" },
    { number: 2, label: "Details" },
    { number: 3, label: "Payment" },
  ];

  return (
    <main className="flex-1 bg-slate-50/60 py-8 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
        <Link
          href="/providers"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 transition-colors hover:text-teal-800"
        >
          <ArrowLeft className="size-4" />
          Back to All Providers
        </Link>

        {isLoading ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
              <div className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
            </div>
            <div className="lg:col-span-5">
              <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
            </div>
          </div>
        ) : error || !Provider ? (
          <Card className="rounded-2xl border-slate-200 bg-white">
            <CardContent className="flex flex-col items-center gap-3 p-12 text-center">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
                <Wrench className="size-7" />
              </span>
              <h1 className="text-xl font-semibold text-slate-900">
                {error || "Provider not found"}
              </h1>
              <p className="max-w-md text-sm text-slate-600">
                This profile may not exist or is awaiting verification.
              </p>
              <Link href="/providers" className="mt-2">
                <Button type="button" className="gap-1.5">
                  Browse All Providers
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-12">
            {/* LEFT COLUMN: Large Portrait Profile + Optional Info + Customer Reviews */}
            <div className="space-y-6 lg:col-span-7">
              <Card className="overflow-hidden rounded-2xl border-slate-200 bg-white py-0 shadow-xs">
                <div className="bg-linear-to-br from-teal-50/80 via-white to-white p-6 sm:p-7">
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                    {/* 4:3 Portrait Photo */}
                    <div className="relative aspect-4/3 w-full shrink-0 overflow-hidden rounded-2xl border border-teal-100 bg-linear-to-br from-teal-50 via-white to-teal-100/70 shadow-sm sm:w-56">
                      {hasPhoto && Provider.profileImage ? (
                        <Image
                          src={Provider.profileImage}
                          alt={Provider.name}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, 224px"
                          onError={() =>
                            setFailedImageSrc(Provider.profileImage ?? null)
                          }
                          className="object-cover object-[center_20%]"
                        />
                      ) : (
                        <div className="flex size-full flex-col items-center justify-center gap-2">
                          <span className="inline-flex size-20 items-center justify-center rounded-full border-2 border-teal-200 bg-white text-2xl font-bold text-teal-700 shadow-xs">
                            {getInitials(Provider.name)}
                          </span>
                          <Wrench className="size-4 text-teal-600/60" />
                        </div>
                      )}
                    </div>

                    {/* Core Profile Identity */}
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                              {Provider.name}
                            </h1>
                            {Provider.isVerified ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                                <BadgeCheck className="size-3.5 text-teal-600" />
                                Verified
                              </span>
                            ) : null}
                          </div>
                          {Provider.category ? (
                            <p className="mt-1 text-sm font-semibold text-teal-700">
                              {Provider.category}
                            </p>
                          ) : null}
                        </div>

                        {user?.role === "Customer" ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={togglingId === Provider.id}
                            onClick={() => void toggleWishlist(Provider)}
                            className={`gap-1.5 rounded-xl ${
                              isSaved(Provider.id)
                                ? "border-rose-200 bg-rose-50 text-rose-600"
                                : ""
                            }`}
                          >
                            <Heart
                              className={`size-4 ${
                                isSaved(Provider.id)
                                  ? "fill-rose-500 text-rose-500"
                                  : ""
                              }`}
                            />
                            {isSaved(Provider.id) ? "Saved" : "Save"}
                          </Button>
                        ) : null}
                      </div>

                      {/* Real Rating */}
                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        {Provider.reviewCount > 0 &&
                        Provider.averageRating !== null ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
                            <Star className="size-3.5 fill-amber-400 text-amber-400" />
                            {Provider.averageRating.toFixed(1)} (
                            {Provider.reviewCount}{" "}
                            {Provider.reviewCount === 1 ? "review" : "reviews"})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500">
                            <Star className="size-3.5 text-slate-400" />
                            No ratings yet
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1 text-sm font-bold text-teal-800">
                          {typeof Provider.consultationFee === "number"
                            ? `৳${Provider.consultationFee.toLocaleString()} / booking`
                            : "Contact provider"}
                        </span>
                      </div>

                      {/* Real Optional Credentials (shown only when set by Provider) */}
                      {Provider.licenseNumber ||
                      typeof Provider.experienceYears === "number" ? (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {Provider.licenseNumber ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                              <FileBadge className="size-3.5 text-teal-600" />
                              License: {Provider.licenseNumber}
                            </span>
                          ) : null}
                          {typeof Provider.experienceYears === "number" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                              <Briefcase className="size-3.5 text-teal-600" />
                              {Provider.experienceYears}{" "}
                              {Provider.experienceYears === 1
                                ? "year"
                                : "years"}{" "}
                              experience
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>

                {/* Practice Clinic / Location & Bio — strictly shown only when Provider set them */}
                {Provider.clinic || Provider.location || Provider.bio ? (
                  <CardContent className="space-y-6 border-t border-slate-100 p-6 sm:p-7">
                    {Provider.clinic || Provider.location ? (
                      <div className="grid gap-4 sm:grid-cols-2">
                        {Provider.clinic ? (
                          <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                            <Building2 className="mt-0.5 size-5 shrink-0 text-teal-600" />
                            <div>
                              <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                                Service Area / Workshop
                              </p>
                              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                                {Provider.clinic}
                              </p>
                            </div>
                          </div>
                        ) : null}

                        {Provider.location ? (
                          <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                            <MapPin className="mt-0.5 size-5 shrink-0 text-teal-600" />
                            <div>
                              <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                                Location
                              </p>
                              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                                {Provider.location}
                              </p>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    {Provider.bio ? (
                      <div className="space-y-2">
                        <h2 className="text-base font-bold text-slate-900">
                          About {Provider.name}
                        </h2>
                        <p className="text-sm leading-relaxed text-slate-600">
                          {Provider.bio}
                        </p>
                      </div>
                    ) : null}
                  </CardContent>
                ) : null}
              </Card>

              {/* Service Packages Card */}
              {packages.length > 0 ? (
                <Card
                  id="service-packages"
                  className="rounded-2xl border-slate-200 bg-white shadow-xs"
                >
                  <CardHeader className="border-b border-slate-100 pb-4">
                    <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
                      <Package className="size-4.5 text-teal-600" />
                      Service Packages
                    </CardTitle>
                    <CardDescription>
                      Pick a fixed-price package below to include it with your
                      booking.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-3.5 pt-5 sm:grid-cols-2">
                    {packages.map((pkg) => {
                      const isPicked = selectedPackageId === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() =>
                            setSelectedPackageId((prev) =>
                              prev === pkg.id ? "" : pkg.id
                            )
                          }
                          className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                            isPicked
                              ? "border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20"
                              : "border-slate-200 bg-slate-50/50 hover:border-teal-300 hover:bg-white"
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-bold text-slate-900">
                                {pkg.name}
                              </h3>
                              <span className="shrink-0 text-sm font-bold text-teal-700 tabular-nums">
                                ৳{pkg.price.toLocaleString()}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed text-slate-600">
                              {pkg.description}
                            </p>
                            <ul className="space-y-1 pt-1">
                              {pkg.includedItems.map((item, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-1.5 text-xs text-slate-700"
                                >
                                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="mt-3 pt-2 text-[11px] font-semibold text-teal-700">
                            {isPicked ? "Selected for booking" : "Select package"}
                          </div>
                        </button>
                      );
                    })}
                  </CardContent>
                </Card>
              ) : null}

              {/* Customer Reviews Card */}
              <Card
                id="Customer-reviews"
                className="rounded-2xl border-slate-200 bg-white shadow-xs"
              >
                <CardHeader className="border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
                        <MessageSquareText className="size-4.5 text-teal-600" />
                        Customer Reviews
                      </CardTitle>
                      <CardDescription>
                        Verified feedback from customers after completed
                        bookings.
                      </CardDescription>
                    </div>
                    {Provider.reviewCount > 0 && Provider.averageRating !== null ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        {Provider.averageRating.toFixed(1)} ({Provider.reviewCount}{" "}
                        {Provider.reviewCount === 1 ? "review" : "reviews"})
                      </span>
                    ) : null}
                  </div>
                </CardHeader>

                <CardContent className="pt-5">
                  {reviews.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center">
                      <Star className="mx-auto size-8 text-slate-300" />
                      <p className="mt-2 text-sm font-semibold text-slate-800">
                        No ratings yet
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        No written reviews yet for {Provider.name}. Verified
                        Customer reviews appear here after completed bookings.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {reviews.map((review) => (
                        <div
                          key={review.id}
                          className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {review.CustomerName}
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
            </div>

            {/* RIGHT COLUMN: Sticky Booking Card with 3-Step Progress */}
            <div className="lg:sticky lg:top-24 lg:col-span-5">
              <Card
                id="book-slot"
                className="scroll-mt-24 overflow-hidden rounded-2xl border-teal-200/80 bg-white shadow-sm"
              >
                <CardHeader className="border-b border-teal-100 bg-linear-to-r from-teal-50/80 via-white to-teal-50/40 pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg font-bold text-slate-900">
                    <CalendarDays className="size-5 text-teal-600" />
                    Book Service
                  </CardTitle>
                  <CardDescription>
                    Reserve an open time slot and confirm via secure checkout.
                  </CardDescription>

                  {/* Part E.3 — 3-Step Booking Progress Indicator */}
                  <ol
                    aria-label="Booking progress"
                    className="mt-4 grid grid-cols-3 gap-2"
                  >
                    {bookingSteps.map((step) => {
                      const isDone = currentStep > step.number;
                      const isCurrent = currentStep === step.number;
                      return (
                        <li
                          key={step.number}
                          className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors ${
                            isDone
                              ? "border-teal-200 bg-teal-50 text-teal-800"
                              : isCurrent
                                ? "border-teal-600 bg-teal-600 text-white"
                                : "border-slate-200 bg-white text-slate-500"
                          }`}
                        >
                          <span
                            className={`inline-flex size-4.5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                              isDone
                                ? "bg-teal-600 text-white"
                                : isCurrent
                                  ? "bg-white/20 text-white"
                                  : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {isDone ? (
                              <Check className="size-3" />
                            ) : (
                              step.number
                            )}
                          </span>
                          <span className="truncate">{step.label}</span>
                        </li>
                      );
                    })}
                  </ol>
                </CardHeader>

                <CardContent className="space-y-5 pt-5">
                  {availableDates.length === 0 ? (
                    <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center">
                      <CalendarClock className="size-8 text-slate-400" />
                      <p className="text-sm font-semibold text-slate-800">
                        No upcoming slots published yet
                      </p>
                      <p className="text-xs text-slate-500">
                        {Provider.name} hasn&apos;t opened booking slots yet.
                        Check back soon or browse other available providers.
                      </p>
                      <Link href="/providers" className="mt-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="gap-1.5 border-teal-200 text-teal-700 hover:bg-teal-50"
                        >
                          Browse All Providers
                          <ArrowRight className="size-3.5" />
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <>
                      {/* Step 1A: Monthly Availability Calendar + Quick Date Pills */}
                      <div className="space-y-3">
                        <Label className="text-xs font-semibold text-slate-700">
                          {t.booking.selectDate}
                        </Label>

                        <AvailabilityCalendar
                          ProviderId={Provider.id}
                          selectedDate={selectedDate}
                          onSelectDate={handleDateChange}
                          refreshSignal={calendarRefreshSignal}
                        />

                        <div className="flex flex-wrap gap-2">
                          {availableDates.map((dateStr) => {
                            const isActive = dateStr === selectedDate;
                            return (
                              <button
                                key={dateStr}
                                type="button"
                                onClick={() => handleDateChange(dateStr)}
                                disabled={submittingBooking}
                                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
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

                      {/* Step 1B: Time Slot Grid */}
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold text-slate-700">
                          {t.booking.pickSlot} ({formatDate(selectedDate)})
                        </Label>

                        {loadingSlots ? (
                          <div className="grid grid-cols-2 gap-2.5">
                            {Array.from({ length: 4 }).map((_, idx) => (
                              <div
                                key={idx}
                                className="h-18 animate-pulse rounded-xl bg-slate-100"
                              />
                            ))}
                          </div>
                        ) : slots.length === 0 ? (
                          <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                            No slots available on this date.
                          </p>
                        ) : (
                          <div className="grid grid-cols-2 gap-2.5">
                            {slots.map((slot) => {
                              const isSelected = slot.id === selectedSlotId;
                              return (
                                <button
                                  key={slot.id}
                                  type="button"
                                  disabled={slot.booked || submittingBooking}
                                  onClick={() => setSelectedSlotId(slot.id)}
                                  className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all ${
                                    slot.booked
                                      ? "cursor-not-allowed border-slate-200 bg-slate-100/90 text-slate-400 opacity-75"
                                      : isSelected
                                        ? "border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20"
                                        : "border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/30"
                                  }`}
                                >
                                  <div className="flex w-full items-center justify-between gap-1">
                                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">
                                      <Clock className="size-3 text-teal-600" />
                                      {slot.startTime}
                                    </span>
                                    {slot.booked ? (
                                      <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                                        Booked
                                      </span>
                                    ) : null}
                                  </div>
                                  <div className="flex w-full items-center justify-between text-[11px] text-slate-600">
                                    <span
                                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                        slot.mode === "Online"
                                          ? "border-sky-200 bg-sky-50 text-sky-700"
                                          : "border-emerald-200 bg-emerald-50 text-emerald-700"
                                      }`}
                                    >
                                      {slot.mode === "Online" ? (
                                        <Video className="size-2.5" />
                                      ) : (
                                        <Building2 className="size-2.5" />
                                      )}
                                      {slot.mode === "Online"
                                        ? t.booking.online
                                        : t.booking.offline}
                                    </span>
                                    <span className="font-bold text-teal-700">
                                      ৳{slot.fee.toLocaleString()}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Optional Service Package Selector inside Booking Card */}
                      {packages.length > 0 ? (
                        <div className="space-y-2 border-t border-slate-100 pt-4">
                          <Label
                            htmlFor="booking-package"
                            className="text-xs font-semibold text-slate-700"
                          >
                            Service Package{" "}
                            <span className="font-normal text-slate-500">
                              (Optional)
                            </span>
                          </Label>
                          <select
                            id="booking-package"
                            value={selectedPackageId}
                            onChange={(e) => setSelectedPackageId(e.target.value)}
                            disabled={submittingBooking}
                            className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                          >
                            <option value="">
                              Standard booking (slot fee)
                            </option>
                            {packages.map((pkg) => (
                              <option key={pkg.id} value={pkg.id}>
                                {pkg.name} — ৳{pkg.price.toLocaleString()}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : null}

                      {/* Step 2: Customer Contact Phone (Required), Service Details (Required), Additional Notes (Optional) */}
                      <div className="space-y-3.5 border-t border-slate-100 pt-4">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="booking-phone"
                            className="text-xs font-semibold text-slate-700"
                          >
                            2. Contact Phone{" "}
                            <span className="text-rose-600">*</span>
                          </Label>
                          <Input
                            id="booking-phone"
                            type="tel"
                            required
                            placeholder="+8801712345678"
                            value={contactPhone}
                            onChange={(e) => {
                              setContactPhone(e.target.value);
                              if (formErrors.contactPhone) {
                                setFormErrors((prev) => ({
                                  ...prev,
                                  contactPhone: undefined,
                                }));
                              }
                            }}
                            disabled={submittingBooking}
                            aria-invalid={Boolean(formErrors.contactPhone)}
                          />
                          {formErrors.contactPhone ? (
                            <p className="text-xs font-medium text-rose-600">
                              {formErrors.contactPhone}
                            </p>
                          ) : (
                            <p className="text-[11px] text-slate-500">
                              Format: +8801XXXXXXXXX (Bangladeshi mobile number)
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <Label
                            htmlFor="booking-reason"
                            className="text-xs font-semibold text-slate-700"
                          >
                            Service Details{" "}
                            <span className="text-rose-600">*</span>
                          </Label>
                          <Input
                            id="booking-reason"
                            type="text"
                            required
                            placeholder="e.g. Kitchen sink pipe leaking, AC gas refill..."
                            value={reason}
                            onChange={(e) => {
                              setReason(e.target.value);
                              if (formErrors.reason) {
                                setFormErrors((prev) => ({
                                  ...prev,
                                  reason: undefined,
                                }));
                              }
                            }}
                            disabled={submittingBooking}
                            aria-invalid={Boolean(formErrors.reason)}
                          />
                          {formErrors.reason ? (
                            <p className="text-xs font-medium text-rose-600">
                              {formErrors.reason}
                            </p>
                          ) : null}
                        </div>

                        <div className="space-y-1.5">
                          <Label
                            htmlFor="booking-history"
                            className="text-xs font-semibold text-slate-700"
                          >
                            Additional Address / Access Notes{" "}
                            <span className="font-normal text-slate-500">
                              (Optional)
                            </span>
                          </Label>
                          <textarea
                            id="booking-history"
                            rows={3}
                            placeholder="Apartment number, gate instructions, or tools needed..."
                            value={medicalHistory}
                            onChange={(e) => setMedicalHistory(e.target.value)}
                            disabled={submittingBooking}
                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                          />
                          <p className="text-[11px] text-slate-500">
                            Shared privately with your assigned provider.
                          </p>
                        </div>
                      </div>

                      {/* Step 3: Payment Gateway & Confirm */}
                      <div className="space-y-3 border-t border-slate-100 pt-4">
                        <Label className="text-xs font-semibold text-slate-700">
                          3. Choose Payment Method
                        </Label>
                        <GatewaySelector
                          value={gateway}
                          onChange={setGateway}
                          disabled={submittingBooking}
                          bkashNumber={paymentSettings.bkashNumber}
                          nagadNumber={paymentSettings.nagadNumber}
                          rocketNumber={paymentSettings.rocketNumber}
                        />

                        {isMfsGateway(gateway) && selectedSlot ? (
                          <MfsPaymentFields
                            gateway={gateway}
                            amount={effectiveBookingAmount}
                            receivingNumber={
                              gateway === "bkash"
                                ? paymentSettings.bkashNumber || ""
                                : gateway === "nagad"
                                  ? paymentSettings.nagadNumber || ""
                                  : paymentSettings.rocketNumber || ""
                            }
                            trxId={mfsTrxId}
                            senderNumber={mfsSenderNumber}
                            onTrxIdChange={setMfsTrxId}
                            onSenderNumberChange={setMfsSenderNumber}
                            disabled={submittingBooking}
                            idPrefix="detail-mfs"
                          />
                        ) : null}
                      </div>

                      <div className="space-y-3 rounded-xl border border-teal-100 bg-teal-50/40 p-4">
                        {selectedSlot ? (
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div>
                              <p className="font-semibold text-slate-900">
                                {formatDate(selectedDate)} ·{" "}
                                {selectedSlot.startTime} ({selectedSlot.mode})
                              </p>
                              {selectedPackage ? (
                                <p className="mt-0.5 font-medium text-teal-800">
                                  Package: {selectedPackage.name}
                                </p>
                              ) : null}
                              <p className="mt-0.5 text-slate-600">
                                Pay via{" "}
                                {isMfsGateway(gateway)
                                  ? `${formatPaymentMethodLabel(gateway)} (Mobile Banking)`
                                  : "Stripe (Card)"}
                              </p>
                            </div>
                            <span className="text-lg font-bold text-teal-800">
                              ৳{effectiveBookingAmount.toLocaleString()}
                            </span>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-600">
                            Select an available time slot above to unlock
                            checkout.
                          </p>
                        )}

                        <Button
                          type="button"
                          size="lg"
                          disabled={!selectedSlot || submittingBooking}
                          onClick={handleBookAndPay}
                          className="w-full gap-2 bg-teal-600 text-white hover:bg-teal-700"
                        >
                          {submittingBooking ? (
                            <>
                              <Loader2 className="size-4 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <CreditCard className="size-4" />
                              {isMfsGateway(gateway)
                                ? "Confirm Payment"
                                : "Confirm & Pay"}
                            </>
                          )}
                        </Button>
                      </div>

                      <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
                        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-teal-600" />
                        Complete payment within 30 minutes of reserving your
                        slot, otherwise the hold releases automatically.
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
