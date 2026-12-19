"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarCheck,
  Clock,
  Search,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Video,
} from "lucide-react";
import { DoctorAvatar } from "@/components/doctors/DoctorAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Doctor, PublicAnalytics } from "@/types/auth";

interface HeroSectionProps {
  liveDoctor: Doctor | null;
  availableDoctorsNow: number;
  stats: PublicAnalytics | null;
  isLoading: boolean;
}

export function HeroSection({
  liveDoctor,
  availableDoctorsNow,
  stats,
  isLoading,
}: HeroSectionProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/doctors?search=${encodeURIComponent(trimmed)}`);
      return;
    }
    router.push("/doctors");
  };

  const statItems = [
    {
      label: "Verified Doctors",
      value: isLoading ? "..." : String(stats?.verifiedDoctors ?? 0),
      icon: UserCheck,
    },
    {
      label: "Departments",
      value: isLoading ? "..." : String(stats?.departmentsCount ?? 0),
      icon: Building2,
    },
    {
      label: "Completed Appointments",
      value: isLoading ? "..." : String(stats?.completedAppointments ?? 0),
      icon: CalendarCheck,
    },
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
                Verified Medical Specialists Across Bangladesh
              </span>

              <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Specialist Care You Can Trust,{" "}
                <span className="text-teal-600">Right When You Need It</span>
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Compare verified doctors by specialty, location, and transparent
                consultation fees for seamless online and in-clinic care.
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
                    placeholder="Search by specialty, doctor name, or city..."
                    aria-label="Search specialists by specialty or city"
                    className="h-11 border-0 bg-transparent pl-10 text-sm shadow-none focus-visible:ring-0"
                  />
                </div>

                <Button type="submit" size="lg" className="h-11 px-6">
                  Search Specialists
                </Button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/doctors">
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
                    Learn About SafeCare
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Right Column: Part D — Live Consultation Card (100% Real Availability) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              className="lg:col-span-5"
            >
              <div className="overflow-hidden rounded-3xl border border-teal-200/80 bg-white shadow-xl shadow-teal-900/5">
                {/* Card Header */}
                <div className="flex items-center justify-between gap-3 border-b border-teal-100 bg-linear-to-r from-teal-50 via-white to-teal-50/60 px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
                      <Video className="size-4.5" />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        Live Consultation
                      </h2>
                      <p className="text-[11px] text-slate-500">
                        Real-time open slots today
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                      availableDoctorsNow > 0
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-slate-50 text-slate-600"
                    }`}
                  >
                    <span
                      className={`size-2 rounded-full ${
                        availableDoctorsNow > 0
                          ? "animate-pulse bg-emerald-500"
                          : "bg-slate-400"
                      }`}
                    />
                    {isLoading
                      ? "Checking..."
                      : `${availableDoctorsNow} available now`}
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-5">
                  {isLoading ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3.5">
                        <div className="size-14 animate-pulse rounded-full bg-slate-100" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-36 animate-pulse rounded bg-slate-100" />
                          <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
                        </div>
                      </div>
                      <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
                    </div>
                  ) : liveDoctor ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3.5 rounded-2xl border border-teal-100 bg-teal-50/40 p-4">
                        <DoctorAvatar
                          name={liveDoctor.name}
                          src={liveDoctor.profileImage}
                          size="md"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-base font-bold text-slate-900">
                              {liveDoctor.name}
                            </p>
                            {liveDoctor.isVerified ? (
                              <BadgeCheck className="size-4 shrink-0 text-teal-600" />
                            ) : null}
                          </div>
                          {liveDoctor.department ? (
                            <p className="truncate text-xs font-semibold text-teal-700">
                              {liveDoctor.department}
                            </p>
                          ) : null}
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                            {liveDoctor.nextSlotTimeToday ? (
                              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                                <Clock className="size-3" />
                                Next slot: {liveDoctor.nextSlotTimeToday}
                              </span>
                            ) : null}
                            {typeof liveDoctor.consultationFee === "number" ? (
                              <span className="font-bold text-slate-900">
                                ৳{liveDoctor.consultationFee.toLocaleString()}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                        <span>Doctors available now</span>
                        <span className="font-bold text-teal-700">
                          {availableDoctorsNow}{" "}
                          {availableDoctorsNow === 1 ? "doctor" : "doctors"}
                        </span>
                      </div>

                      <Link
                        href={`/doctors/${liveDoctor.id}#book-slot`}
                        className="block"
                      >
                        <Button
                          type="button"
                          size="lg"
                          className="w-full gap-2 rounded-xl bg-teal-600 text-white hover:bg-teal-700"
                        >
                          Book Now
                          <ArrowRight className="size-4" />
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-7 text-center">
                        <span className="inline-flex size-11 items-center justify-center rounded-full bg-white text-teal-600 shadow-xs">
                          <Stethoscope className="size-5" />
                        </span>
                        <p className="text-sm font-semibold text-slate-900">
                          No doctors available right now
                        </p>
                        <p className="text-xs leading-relaxed text-slate-500">
                          No open slots remain for today. Browse all verified
                          specialists to reserve an upcoming date.
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                        <span>Doctors available now</span>
                        <span className="font-bold text-slate-900">0</span>
                      </div>

                      <Link href="/doctors" className="block">
                        <Button
                          type="button"
                          variant="outline"
                          size="lg"
                          className="w-full gap-2 rounded-xl border-teal-200 text-teal-700 hover:bg-teal-50"
                        >
                          Browse all doctors
                          <ArrowRight className="size-4" />
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Specialist Join Footer */}
                <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-center text-xs text-slate-600">
                  Are you a licensed specialist?{" "}
                  <Link
                    href="/register"
                    className="font-semibold text-teal-700 transition-colors hover:text-teal-800 hover:underline"
                  >
                    Join Now
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Part E.1 — Real Public Platform Stats Strip */}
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
