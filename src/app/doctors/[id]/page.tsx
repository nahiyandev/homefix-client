"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarClock,
  FileBadge,
  MapPin,
  Star,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import { DoctorAvatar } from "@/components/doctors/DoctorAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ApiError, doctorApi } from "@/lib/api";
import type { Doctor } from "@/types/auth";

export default function DoctorProfilePage() {
  const params = useParams<{ id: string }>();
  const doctorId = typeof params?.id === "string" ? params.id : "";

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!doctorId) {
      setError("Specialist not found.");
      setIsLoading(false);
      return;
    }

    let active = true;

    const loadDoctor = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await doctorApi.getById(doctorId);
        if (active) {
          setDoctor(data.doctor);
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

    void loadDoctor();

    return () => {
      active = false;
    };
  }, [doctorId]);

  return (
    <main className="flex-1 bg-slate-50/60 py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/doctors"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800"
        >
          <ArrowLeft className="size-4" />
          Back to All Specialists
        </Link>

        {isLoading ? (
          <Card className="mt-6 border-slate-200 bg-white">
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
          <Card className="mt-6 border-slate-200 bg-white">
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
          <Card className="mt-6 overflow-hidden border-slate-200 bg-white shadow-sm">
            <div className="border-b border-teal-100 bg-gradient-to-r from-teal-50/80 via-white to-teal-50/40 p-6 sm:p-8">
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
                        <Star className="size-4 fill-amber-400 text-amber-400" />
                        <strong className="text-slate-900">
                          {doctor.rating.toFixed(1)}
                        </strong>
                        <span>({doctor.totalReviews} reviews)</span>
                      </span>

                      {doctor.licenseNumber ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          <FileBadge className="size-3.5 text-teal-600" />
                          License: {doctor.licenseNumber}
                        </span>
                      ) : null}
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
                  <Button
                    type="button"
                    size="sm"
                    className="mt-1 gap-1.5"
                    onClick={() =>
                      toast.info(
                        "Online appointment booking is opening soon."
                      )
                    }
                  >
                    <CalendarClock className="size-4" />
                    Book Consultation
                  </Button>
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
                      {doctor.clinic || "Clinic information not provided"}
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
                      {doctor.location || "Bangladesh"}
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
        )}
      </div>
    </main>
  );
}
