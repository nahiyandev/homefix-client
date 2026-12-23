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
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl space-y-2"
        >
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
            <span className="inline-flex size-6 items-center justify-center rounded-lg bg-white text-teal-600 shadow-2xs">
              <HeartPulse className="size-3.5" />
            </span>
            Specialties
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Browse by Department
          </h2>
          <div className="h-1 w-14 rounded-full bg-linear-to-r from-teal-600 to-cyan-400" />
          <p className="text-sm text-slate-600">
            Select a medical department to filter verified specialists ready to
            help.
          </p>
        </motion.div>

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
          <div className="mt-8 flex flex-col items-center gap-2.5 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <Stethoscope className="size-6" />
            </span>
            <p className="text-sm font-semibold text-slate-900">
              No departments available yet
            </p>
            <p className="max-w-md text-xs text-slate-500">
              Departments appear automatically once verified specialists join
              HomeFix.
            </p>
            <Link
              href="/Providers"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Browse all Providers
              <ChevronRight className="size-3.5" />
            </Link>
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
                    href={`/Providers?department=${encodeURIComponent(dept.name)}`}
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
                        {dept.ProviderCount}{" "}
                        {dept.ProviderCount === 1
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
