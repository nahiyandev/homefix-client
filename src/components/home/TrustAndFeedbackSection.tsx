"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  MessageSquareHeart,
  Quote,
  Star,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PlatformStats } from "@/types/auth";

interface Testimonial {
  name: string;
  city: string;
  department: string;
  quote: string;
  rating: number;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Tanvir Ahmed",
    city: "Dhaka",
    department: "Cardiology",
    quote:
      "Finding a verified cardiologist for my father used to take hours of phone calls. On SafeCare we compared consultation fees and clinic locations in two minutes.",
    rating: 5,
  },
  {
    name: "Maliha Chowdhury",
    city: "Chattogram",
    department: "Pediatrics",
    quote:
      "Having clear BMDC verification badges and real patient ratings gave me confidence when choosing a pediatrician for my newborn daughter.",
    rating: 5,
  },
  {
    name: "Rafiqul Islam",
    city: "Dhaka",
    department: "Neurology",
    quote:
      "I filtered specialists by department and fee range and immediately found a neurologist near Banani. Everything is straightforward and transparent.",
    rating: 5,
  },
  {
    name: "Sharmin Akter",
    city: "Chattogram",
    department: "General Medicine",
    quote:
      "SafeCare makes specialist discovery calm and organized. The doctor profiles include clinic details, bios, and upfront fees without hidden surprises.",
    rating: 5,
  },
];

interface TrustAndFeedbackSectionProps {
  stats: PlatformStats | null;
  isLoading: boolean;
}

export function TrustAndFeedbackSection({
  stats,
  isLoading,
}: TrustAndFeedbackSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? TESTIMONIALS.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === TESTIMONIALS.length - 1 ? 0 : prev + 1
    );
  };

  const current = TESTIMONIALS[activeIndex];

  const metrics = [
    {
      label: "Verified Specialists",
      value: isLoading ? "—" : String(stats?.verifiedDoctors ?? 0),
      note: "Active BMDC-verified doctors on SafeCare",
      icon: UserCheck,
    },
    {
      label: "Medical Departments",
      value: isLoading ? "—" : String(stats?.departmentsCount ?? 6),
      note: "Core specialties available across Dhaka & Chattogram",
      icon: Building2,
    },
    {
      label: "Patient Reviews",
      value: isLoading ? "—" : String(stats?.totalReviews ?? 0),
      note: "Ratings submitted across verified specialist profiles",
      icon: MessageSquareHeart,
    },
  ];

  return (
    <section className="border-t border-slate-200/80 bg-gradient-to-b from-slate-50 to-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Trust metrics */}
        <div className="grid gap-5 md:grid-cols-3">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <div
                key={metric.label}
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
              </div>
            );
          })}
        </div>

        {/* Patient feedback slider */}
        <div className="mt-12 rounded-2xl border border-teal-100 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Patient Feedback
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                Trusted by Families Across Bangladesh
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Previous testimonial"
                onClick={handlePrev}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Next testimonial"
                onClick={handleNext}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>

          <div className="mt-6 min-h-[150px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <Quote className="size-8 text-teal-200" />
                <p className="max-w-3xl text-base leading-relaxed text-slate-700 sm:text-lg">
                  &ldquo;{current.quote}&rdquo;
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {current.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {current.city} &middot; {current.department}
                    </p>
                  </div>

                  <div
                    aria-label={`${current.rating} out of 5 stars`}
                    className="flex items-center gap-1"
                  >
                    {Array.from({ length: current.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="size-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2">
            {TESTIMONIALS.map((item, idx) => (
              <button
                key={item.name}
                type="button"
                aria-label={`View testimonial from ${item.name}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex
                    ? "w-7 bg-teal-600"
                    : "w-2 bg-slate-200 hover:bg-slate-300"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
