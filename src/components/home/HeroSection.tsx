"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  HeartPulse,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  UserCheck,
} from "lucide-react";
import { ProviderAvatar } from "@/components/Providers/ProviderAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/context/LanguageContext";
import { aiApi, ApiError } from "@/lib/api";
import type {
  AiStructuredReply,
  Provider,
  PublicAnalytics,
} from "@/types/auth";

type HeroCardTab = "Providers" | "triage" | "metrics";

interface HeroSectionProps {
  liveProviders: Provider[];
  availableProvidersNow: number;
  stats: PublicAnalytics | null;
  isLoading: boolean;
}

export function HeroSection({
  liveProviders,
  availableProvidersNow,
  stats,
  isLoading,
}: HeroSectionProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<HeroCardTab>("Providers");
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Quick AI Triage state
  const [symptomInput, setSymptomInput] = useState("");
  const [triageLoading, setTriageLoading] = useState(false);
  const [triageError, setTriageError] = useState<string | null>(null);
  const [triageReply, setTriageReply] = useState<AiStructuredReply | null>(
    null
  );

  const safeCarouselIndex =
    liveProviders.length > 0 ? carouselIndex % liveProviders.length : 0;
  const activeLiveProvider =
    liveProviders.length > 0 ? liveProviders[safeCarouselIndex] : null;

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/Providers?search=${encodeURIComponent(trimmed)}`);
      return;
    }
    router.push("/Providers");
  };

  const handlePrevProvider = () => {
    if (liveProviders.length <= 1) return;
    setCarouselIndex((prev) =>
      prev === 0 ? liveProviders.length - 1 : prev - 1
    );
  };

  const handleNextProvider = () => {
    if (liveProviders.length <= 1) return;
    setCarouselIndex((prev) => (prev + 1) % liveProviders.length);
  };

  const handleQuickTriage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = symptomInput.trim();
    if (trimmed.length < 3) {
      setTriageError("Please describe your symptom briefly (min 3 characters).");
      return;
    }

    setTriageLoading(true);
    setTriageError(null);
    try {
      const res = await aiApi.chat(trimmed);
      setTriageReply(res.reply);
    } catch (error) {
      setTriageError(
        error instanceof ApiError
          ? error.message
          : "Unable to analyze symptoms right now. Please open the full AI Assistant."
      );
    } finally {
      setTriageLoading(false);
    }
  };

  const statItems = [
    {
      label: "Verified Providers",
      value: isLoading ? "..." : String(stats?.verifiedProviders ?? 0),
      icon: UserCheck,
    },
    {
      label: "Departments",
      value: isLoading ? "..." : String(stats?.departmentsCount ?? 0),
      icon: Building2,
    },
    {
      label: "Completed Bookings",
      value: isLoading ? "..." : String(stats?.completedBookings ?? 0),
      icon: CalendarCheck,
    },
  ];

  const trustMetrics = [
    {
      label: "Verified Providers",
      value: isLoading ? "..." : String(stats?.verifiedProviders ?? 0),
      icon: UserCheck,
    },
    {
      label: "Departments",
      value: isLoading ? "..." : String(stats?.departmentsCount ?? 0),
      icon: Building2,
    },
    {
      label: "Completed Visits",
      value: isLoading ? "..." : String(stats?.completedBookings ?? 0),
      icon: CalendarCheck,
    },
    {
      label: "Average Rating",
      value: isLoading
        ? "..."
        : stats &&
            stats.totalReviews > 0 &&
            typeof stats.averageRating === "number"
          ? `${stats.averageRating.toFixed(1)} / 5`
          : "No ratings yet",
      icon: Star,
    },
  ];

  const tabs: Array<{ id: HeroCardTab; label: string }> = [
    { id: "Providers", label: "Live Providers" },
    { id: "triage", label: "Quick AI Triage" },
    { id: "metrics", label: "Trust Metrics" },
  ];

  return (
    <>
      <section className="relative overflow-hidden border-b border-teal-100/80 bg-linear-to-b from-teal-50/80 via-white to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/3 h-80 w-2xl -translate-x-1/2 rounded-full bg-teal-200/30 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 lg:py-22">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Hero copy + Search bar + Primary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1 text-xs font-semibold text-teal-800 shadow-xs">
                <ShieldCheck className="size-3.5 text-teal-600" />
                {t.hero.badge}
              </span>

              <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                {t.hero.titleStart}{" "}
                <span className="text-teal-600">{t.hero.titleHighlight}</span>{" "}
                {t.hero.titleEnd}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {t.hero.subtitle}
              </p>

              <form
                onSubmit={handleSearch}
                className="mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-md sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="..."
                    aria-label="Search specialists by specialty, Provider name, or city"
                    className="h-11 border-0 bg-transparent pl-10 text-sm shadow-none focus-visible:ring-0"
                  />
                </div>

                <Button type="submit" size="lg" className="h-11 px-6">
                  Search Specialists
                </Button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/Providers">
                  <Button type="button" size="lg" className="h-11 gap-2 px-6">
                    Find a Specialist
                    <ArrowRight className="size-4" />
                  </Button>
                </Link>
                <Link href="/about">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="h-11 px-6"
                  >
                    Learn About HomeFix
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Right Column: Part A — 3-Tab Live Consultation Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              className="lg:col-span-5"
            >
              <div className="overflow-hidden rounded-3xl border border-teal-200/80 bg-white shadow-xl shadow-teal-900/5">
                {/* Header */}
                <div className="border-b border-teal-100 bg-linear-to-r from-teal-50 via-white to-teal-50/60 px-5 pb-4 pt-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-teal-700 uppercase">
                        <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
                        Live Telehealth Ecosystem
                      </span>
                      <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900">
                        Instant Care Coordination
                      </h2>
                    </div>

                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl border border-teal-200 bg-white text-teal-600 shadow-xs">
                      <HeartPulse className="size-5" />
                    </span>
                  </div>

                  {/* 3 Interactive Tabs */}
                  <div
                    role="tablist"
                    aria-label="Live consultation options"
                    className="mt-4 grid grid-cols-3 gap-1 rounded-xl border border-slate-200/80 bg-slate-50/90 p-1"
                  >
                    {tabs.map((tab) => {
                      const selected = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => setActiveTab(tab.id)}
                          className={`rounded-lg px-2 py-2 text-xs font-semibold transition-all ${
                            selected
                              ? "bg-teal-600 text-white shadow-xs"
                              : "text-slate-600 hover:bg-white hover:text-teal-700"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tab Panel Body */}
                <div className="min-h-60 p-5">
                  <AnimatePresence mode="wait">
                    {activeTab === "Providers" ? (
                      <motion.div
                        key="tab-Providers"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                              availableProvidersNow > 0
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-slate-200 bg-slate-50 text-slate-600"
                            }`}
                          >
                            <span
                              className={`size-1.5 rounded-full ${
                                availableProvidersNow > 0
                                  ? "animate-pulse bg-emerald-500"
                                  : "bg-slate-400"
                              }`}
                            />
                            {isLoading
                              ? "Checking availability..."
                              : `${availableProvidersNow} ${
                                  availableProvidersNow === 1
                                    ? "Provider"
                                    : "Providers"
                                } available today`}
                          </span>

                          {liveProviders.length > 1 ? (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] font-medium text-slate-500">
                                {safeCarouselIndex + 1} / {liveProviders.length}
                              </span>
                              <button
                                type="button"
                                aria-label="Previous available Provider"
                                onClick={handlePrevProvider}
                                className="inline-flex size-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-teal-300 hover:text-teal-700"
                              >
                                <ChevronLeft className="size-4" />
                              </button>
                              <button
                                type="button"
                                aria-label="Next available Provider"
                                onClick={handleNextProvider}
                                className="inline-flex size-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-teal-300 hover:text-teal-700"
                              >
                                <ChevronRight className="size-4" />
                              </button>
                            </div>
                          ) : null}
                        </div>

                        {isLoading ? (
                          <div className="space-y-4">
                            <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 p-4">
                              <div className="size-14 animate-pulse rounded-full bg-slate-100" />
                              <div className="flex-1 space-y-2">
                                <div className="h-4 w-36 animate-pulse rounded bg-slate-100" />
                                <div className="h-3 w-28 animate-pulse rounded bg-slate-100" />
                              </div>
                            </div>
                            <div className="h-10 w-full animate-pulse rounded-xl bg-slate-100" />
                          </div>
                        ) : activeLiveProvider ? (
                          <div className="space-y-4">
                            <div className="rounded-2xl border border-teal-100 bg-linear-to-br from-teal-50/50 via-white to-teal-50/30 p-4">
                              <div className="flex items-start gap-3.5">
                                <div className="relative shrink-0">
                                  <ProviderAvatar
                                    name={activeLiveProvider.name}
                                    src={activeLiveProvider.profileImage}
                                    size="md"
                                  />
                                  <span
                                    title="Available today"
                                    className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-white bg-emerald-500"
                                  />
                                </div>

                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="flex items-center gap-1.5">
                                    <p className="truncate text-base font-bold text-slate-900">
                                      {activeLiveProvider.name}
                                    </p>
                                    {activeLiveProvider.isVerified ? (
                                      <BadgeCheck className="size-4 shrink-0 text-teal-600" />
                                    ) : null}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
                                    {activeLiveProvider.department ? (
                                      <span className="font-semibold text-teal-700">
                                        {activeLiveProvider.department}
                                      </span>
                                    ) : null}
                                    {activeLiveProvider.location ? (
                                      <span className="inline-flex items-center gap-0.5 text-slate-500">
                                        <MapPin className="size-3 text-teal-600" />
                                        {activeLiveProvider.location}
                                      </span>
                                    ) : null}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                                    {activeLiveProvider.reviewCount > 0 &&
                                    activeLiveProvider.averageRating !== null ? (
                                      <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                                        {activeLiveProvider.averageRating.toFixed(
                                          1
                                        )}
                                        <span className="font-normal text-slate-500">
                                          ({activeLiveProvider.reviewCount})
                                        </span>
                                      </span>
                                    ) : (
                                      <span className="text-slate-500">
                                        No ratings yet
                                      </span>
                                    )}

                                    {activeLiveProvider.nextSlotTimeToday ? (
                                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                                        <Clock className="size-3" />
                                        {activeLiveProvider.nextSlotTimeToday}
                                      </span>
                                    ) : null}
                                  </div>
                                </div>
                              </div>

                              <div className="mt-4 flex items-center justify-between gap-3 border-t border-teal-100 pt-3">
                                <div>
                                  <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                                    Fee / Visit
                                  </p>
                                  <p className="text-base font-bold text-teal-700">
                                    {typeof activeLiveProvider.consultationFee ===
                                    "number"
                                      ? `৳${activeLiveProvider.consultationFee.toLocaleString()}`
                                      : "Contact clinic"}
                                  </p>
                                </div>

                                <Link
                                  href={`/Providers/${activeLiveProvider.id}#book-slot`}
                                >
                                  <Button
                                    type="button"
                                    size="sm"
                                    className="gap-1.5 rounded-xl bg-teal-600 px-4 text-white hover:bg-teal-700"
                                  >
                                    Book Slot
                                    <ArrowRight className="size-3.5" />
                                  </Button>
                                </Link>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3.5">
                            <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center">
                              <span className="inline-flex size-10 items-center justify-center rounded-full bg-white text-teal-600 shadow-xs">
                                <Stethoscope className="size-5" />
                              </span>
                              <p className="text-sm font-semibold text-slate-900">
                                No Providers available right now
                              </p>
                              <p className="text-xs leading-relaxed text-slate-500">
                                No open slots remain for today. Browse verified
                                specialists to book an upcoming date.
                              </p>
                            </div>
                            <Link href="/Providers" className="block">
                              <Button
                                type="button"
                                variant="outline"
                                className="w-full gap-2 rounded-xl border-teal-200 text-teal-700 hover:bg-teal-50"
                              >
                                Browse All Providers
                                <ArrowRight className="size-4" />
                              </Button>
                            </Link>
                          </div>
                        )}
                      </motion.div>
                    ) : activeTab === "triage" ? (
                      <motion.div
                        key="tab-triage"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-3.5"
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
                          <Sparkles className="size-4" />
                          Describe a symptom to find the right department
                        </div>

                        <form
                          onSubmit={(e) => void handleQuickTriage(e)}
                          className="flex gap-2"
                        >
                          <Input
                            type="text"
                            value={symptomInput}
                            onChange={(e) => {
                              setSymptomInput(e.target.value);
                              if (triageError) setTriageError(null);
                            }}
                            placeholder="..."
                            aria-label="Enter your symptoms for specialty suggestion"
                            disabled={triageLoading}
                            className="h-10 bg-slate-50/70"
                          />
                          <Button
                            type="submit"
                            size="sm"
                            disabled={triageLoading}
                            className="h-10 shrink-0 gap-1.5 rounded-xl bg-teal-600 px-3.5 text-white hover:bg-teal-700"
                          >
                            {triageLoading ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <Sparkles className="size-4" />
                            )}
                            Check
                          </Button>
                        </form>

                        {triageError ? (
                          <p className="text-xs font-medium text-rose-600">
                            {triageError}
                          </p>
                        ) : null}

                        {triageReply ? (
                          <div className="space-y-2.5 rounded-xl border border-teal-100 bg-teal-50/40 p-3.5 text-xs">
                            {triageReply.isEmergency ? (
                              <div className="flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 p-2 font-semibold text-rose-700">
                                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                                <span>
                                  {triageReply.urgentWarning ||
                                    "Please seek immediate emergency medical care."}
                                </span>
                              </div>
                            ) : null}

                            <p className="line-clamp-3 leading-relaxed text-slate-700">
                              {triageReply.summary}
                            </p>

                            {triageReply.suggestedSpecialties.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {triageReply.suggestedSpecialties
                                  .slice(0, 3)
                                  .map((dept) => (
                                    <Link
                                      key={dept}
                                      href={`/Providers?department=${encodeURIComponent(dept)}`}
                                      className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-teal-800 transition-colors hover:bg-teal-600 hover:text-white"
                                    >
                                      {dept}
                                      <ArrowRight className="size-3" />
                                    </Link>
                                  ))}
                              </div>
                            ) : null}
                          </div>
                        ) : (
                          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-500">
                            Enter symptoms like fever, skin rash, or chest
                            tightness to get instant department recommendations
                            powered by HomeFix AI.
                          </p>
                        )}

                        <Link href="/ai-assistant" className="block">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full gap-1.5 rounded-xl border-teal-200 text-teal-700 hover:bg-teal-50"
                          >
                            <Sparkles className="size-3.5" />
                            Open AI Health Assistant
                            <ArrowRight className="size-3.5" />
                          </Button>
                        </Link>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="tab-metrics"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-3.5"
                      >
                        <div className="grid grid-cols-2 gap-3">
                          {trustMetrics.map((metric) => {
                            const Icon = metric.icon;
                            return (
                              <div
                                key={metric.label}
                                className="rounded-2xl border border-teal-100 bg-teal-50/40 p-3.5"
                              >
                                <span className="inline-flex size-8 items-center justify-center rounded-xl bg-white text-teal-600 shadow-2xs">
                                  <Icon className="size-4" />
                                </span>
                                <p className="mt-2.5 truncate text-lg font-bold tracking-tight text-slate-900">
                                  {metric.value}
                                </p>
                                <p className="text-[11px] font-medium text-slate-600">
                                  {metric.label}
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        <p className="text-[11px] text-slate-500">
                          All counts are live from verified HomeFix specialists,
                          completed Bookings, and Customer reviews.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Bottom Specialist Join Now Box */}
                <div className="border-t border-teal-100 bg-linear-to-r from-teal-50/70 via-slate-50/70 to-teal-50/70 px-5 py-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">
                        Are you a licensed specialist?
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                        Manage daily slots, Customer queues &amp; digital
                        prescriptions.
                      </p>
                    </div>
                    <Link href="/register" className="shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        className="gap-1 rounded-xl bg-teal-600 px-3.5 text-white hover:bg-teal-700"
                      >
                        Join Now
                        <ArrowRight className="size-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Real Public Platform Stats Strip */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-3">
            {statItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/60 px-5 py-4"
                >
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <p className="text-2xl font-bold tracking-tight text-slate-900">
                      {item.value}
                    </p>
                    <p className="text-xs font-medium text-slate-600">
                      {item.label}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
