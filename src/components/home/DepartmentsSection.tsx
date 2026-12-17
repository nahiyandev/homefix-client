"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Baby,
  Bone,
  Brain,
  ChevronRight,
  HeartPulse,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import type { DepartmentSummary } from "@/types/auth";

const getDepartmentIcon = (name: string): LucideIcon => {
  const normalized = name.trim().toLowerCase();
  if (normalized.includes("cardio") || normalized.includes("heart")) {
    return HeartPulse;
  }
  if (normalized.includes("neuro") || normalized.includes("brain")) {
    return Brain;
  }
  if (normalized.includes("pediatr") || normalized.includes("child")) {
    return Baby;
  }
  if (normalized.includes("derma") || normalized.includes("skin")) {
    return Sparkles;
  }
  if (normalized.includes("ortho") || normalized.includes("bone")) {
    return Bone;
  }
  return Stethoscope;
};

interface DepartmentsSectionProps {
  departments: DepartmentSummary[];
  isLoading: boolean;
}

export function DepartmentsSection({
  departments,
  isLoading,
}: DepartmentsSectionProps) {
  return (
    <section
      id="departments"
      className="border-y border-slate-200/80 bg-teal-50/40"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Specialties
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Browse by Department
          </h2>
          <p className="text-sm text-slate-600">
            Select a medical department to filter verified specialists ready to
            help.
          </p>
        </div>

        {isLoading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
              />
            ))}
          </div>
        ) : departments.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center">
            <Stethoscope className="mx-auto size-8 text-teal-600" />
            <p className="mt-2 text-sm font-semibold text-slate-900">
              No departments available yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Departments appear automatically once verified specialists join
              SafeCare.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((dept, index) => {
              const Icon = getDepartmentIcon(dept.name);
              return (
                <motion.div
                  key={dept.name}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.3, delay: index * 0.04 }}
                >
                  <Link
                    href={`/doctors?department=${encodeURIComponent(dept.name)}`}
                    className="group flex h-full items-center gap-4 rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
                  >
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition-colors group-hover:bg-teal-600 group-hover:text-white">
                      <Icon className="size-5" />
                    </span>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate text-base font-semibold text-slate-900 group-hover:text-teal-700">
                          {dept.name}
                        </h3>
                        <ChevronRight className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-600" />
                      </div>
                      {dept.description ? (
                        <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {dept.description}
                        </p>
                      ) : null}
                      <p className="text-[11px] font-medium text-teal-700">
                        {dept.doctorCount}{" "}
                        {dept.doctorCount === 1
                          ? "verified specialist"
                          : "verified specialists"}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
