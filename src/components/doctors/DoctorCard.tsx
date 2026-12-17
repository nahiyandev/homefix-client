"use client";

import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  CalendarClock,
  MapPin,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { DoctorAvatar } from "@/components/doctors/DoctorAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import type { Doctor } from "@/types/auth";

interface DoctorCardProps {
  doctor: Doctor;
}

export function DoctorCard({ doctor }: DoctorCardProps) {
  return (
    <Card className="group flex h-full flex-col justify-between border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md">
      <CardContent className="space-y-4 pt-5">
        <div className="flex items-start gap-3.5">
          <DoctorAvatar
            name={doctor.name}
            src={doctor.profileImage}
            size="lg"
          />

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-1.5">
              <Link
                href={`/doctors/${doctor.id}`}
                className="truncate text-base font-semibold text-slate-900 transition-colors hover:text-teal-700"
              >
                {doctor.name}
              </Link>
              {doctor.isVerified ? (
                <BadgeCheck
                  aria-label="Verified Specialist"
                  className="size-4 shrink-0 text-teal-600"
                />
              ) : null}
            </div>

            {doctor.department ? (
              <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                {doctor.department}
              </span>
            ) : null}

            <div className="flex items-center gap-1 pt-0.5 text-xs text-slate-600">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-slate-800">
                {doctor.rating.toFixed(1)}
              </span>
              <span>({doctor.totalReviews} reviews)</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-3 text-sm text-slate-600">
          {doctor.clinic ? (
            <div className="flex items-center gap-2">
              <Building2 className="size-4 shrink-0 text-teal-600/80" />
              <span className="truncate">{doctor.clinic}</span>
            </div>
          ) : null}

          {doctor.location ? (
            <div className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-teal-600/80" />
              <span className="truncate">{doctor.location}</span>
            </div>
          ) : null}
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 py-3.5">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-slate-500">
            Consultation Fee
          </p>
          <p className="text-base font-semibold text-teal-700">
            {typeof doctor.consultationFee === "number"
              ? `৳${doctor.consultationFee.toLocaleString()}`
              : "Contact clinic"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              toast.info("Appointment booking opens in the next update.")
            }
          >
            <CalendarClock className="size-3.5" />
            Book
          </Button>
          <Link href={`/doctors/${doctor.id}`}>
            <Button type="button" size="sm">
              View Profile
            </Button>
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
