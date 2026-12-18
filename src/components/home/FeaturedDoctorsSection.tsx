"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Stethoscope } from "lucide-react";
import { DoctorCard } from "@/components/doctors/DoctorCard";
import { Button } from "@/components/ui/button";
import type { Doctor } from "@/types/auth";

interface FeaturedDoctorsSectionProps {
  doctors: Doctor[];
  isLoading: boolean;
  error: string | null;
}

export function FeaturedDoctorsSection({
  doctors,
  isLoading,
  error,
}: FeaturedDoctorsSectionProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Verified Directory
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Featured Medical Specialists
          </h2>
          <p className="max-w-2xl text-sm text-slate-600">
            Browse specialists by department, location, and transparent
            consultation fees.
          </p>
        </div>

        <Link href="/doctors" className="shrink-0">
          <Button type="button" variant="outline" className="gap-2">
            View All Specialists
            <ArrowRight className="size-4" />
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center gap-3.5">
                <div className="size-16 rounded-full bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-slate-200" />
                  <div className="h-3 w-1/2 rounded bg-slate-100" />
                  <div className="h-3 w-1/3 rounded bg-slate-100" />
                </div>
              </div>
              <div className="mt-6 space-y-2.5">
                <div className="h-3.5 w-full rounded bg-slate-100" />
                <div className="h-3.5 w-2/3 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-xl border border-rose-200 bg-rose-50/70 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : doctors.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-white p-10 text-center">
          <Stethoscope className="size-8 text-teal-600" />
          <p className="text-base font-medium text-slate-900">
            No specialists are available yet
          </p>
          <p className="max-w-md text-sm text-slate-600">
            Verified doctors will appear here once they register and are
            approved on SafeCare.
          </p>
          <Link href="/register" className="mt-2">
            <Button type="button" variant="outline" className="gap-2">
              Register as a Doctor
              <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor, index) => (
            <motion.div
              key={doctor.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
            >
              <DoctorCard doctor={doctor} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
