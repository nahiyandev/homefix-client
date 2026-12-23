"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  MessageSquareHeart,
  Quote,
  Star,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PublicAnalytics, PublicReview } from "@/types/auth";

interface TrustAndFeedbackSectionProps {
  stats: PublicAnalytics | null;
  reviews: PublicReview[];
  isLoading: boolean;
}

export function TrustAndFeedbackSection({
  stats,
  reviews,
  isLoading,
}: TrustAndFeedbackSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = reviews.length > 0 ? activeIndex % reviews.length : 0;
  const current = reviews.length > 0 ? reviews[safeIndex] : null;

  const handlePrev = () => {
    if (reviews.length === 0) return;
    setActiveIndex((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (reviews.length === 0) return;
    setActiveIndex((prev) => (prev === reviews.length - 1 ? 0 : prev + 1));
  };

  const metrics = [
    {
      label: "Verified Specialists",
      value: isLoading ? "—" : String(stats?.verifiedProviders ?? 0),
      note: "Active approved specialist profiles on HomeFix",
      icon: UserCheck,
    },
    {
      label: "Medical Departments",
      value: isLoading ? "—" : String(stats?.departmentsCount ?? 0),
      note: "Active specialties across verified specialist profiles",
      icon: Building2,
    },
    {
      label: "Completed Consultations",
      value: isLoading ? "—" : String(stats?.completedBookings ?? 0),
      note: "Consultations completed through HomeFix",
      icon: CalendarCheck,
    },
    {
      label: "Customer Reviews",
      value: isLoading ? "—" : String(stats?.totalReviews ?? 0),
      note: "Verified ratings submitted after completed visits",
      icon: MessageSquareHeart,
    },
  ];

  return (
    <section className="border-t border-slate-200/80 bg-linear-to-b from-slate-50 to-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Live platform metrics from MongoDB */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric, idx) => {
            const Icon = metric.icon;
            return (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
              >
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Icon className="size-6" />
                </span>
                <div>
                  <p className="text-3xl font-bold tracking-tight text-slate-900">
                    {metric.value}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-teal-800">
                    {metric.label}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{metric.note}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Real Customer feedback slider — completely hidden when there are 0 reviews */}
        {!isLoading && current ? (
          <div className="mt-12 rounded-2xl border border-teal-100 bg-white p-6 shadow-sm sm:p-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  Customer Feedback
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  Verified Customer Reviews
                </h2>
              </div>

              {reviews.length > 1 ? (
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Previous review"
                    onClick={handlePrev}
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Next review"
                    onClick={handleNext}
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              ) : null}
            </div>

            <div className="mt-6 min-h-37.5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -14 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <Quote className="size-8 text-teal-200" />
                  <p className="max-w-3xl text-base leading-relaxed text-slate-700 sm:text-lg">
                    &ldquo;{current.feedback}&rdquo;
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {current.CustomerName}
                      </p>
                      <p className="text-xs text-slate-500">
                        Consulted {current.ProviderName} &middot;{" "}
                        {current.department}
                      </p>
                    </div>

                    <div
                      aria-label={`${current.rating} out of 5 stars`}
                      className="flex items-center gap-1"
                    >
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`size-4 ${
                            idx < current.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {reviews.length > 1 ? (
              <div className="mt-6 flex items-center justify-center gap-2">
                {reviews.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`View review from ${item.CustomerName}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === safeIndex
                        ? "w-7 bg-teal-600"
                        : "w-2 bg-slate-200 hover:bg-slate-300"
                    }`}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
