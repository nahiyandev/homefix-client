"use client";

import Link from "next/link";
import {
  BadgeCheck,
  BriefcaseMedical,
  Building2,
  CalendarClock,
  FileBadge,
  Heart,
  MapPin,
  Star,
} from "lucide-react";
import { DoctorAvatar } from "@/components/doctors/DoctorAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import type { Doctor } from "@/types/auth";

interface DoctorCardProps {
  doctor: Doctor;
}

export function DoctorCard({ doctor }: DoctorCardProps) {
  const { user } = useAuth();
  const { isSaved, toggleWishlist, togglingId } = useWishlist();

  const showWishlistButton = user?.role === "patient";
  const saved = isSaved(doctor.id);
  const isToggling = togglingId === doctor.id;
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
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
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

              {showWishlistButton ? (
                <button
                  type="button"
                  disabled={isToggling}
                  aria-label={
                    saved
                      ? `Remove ${doctor.name} from wishlist`
                      : `Save ${doctor.name} to wishlist`
                  }
                  title={saved ? "Remove from wishlist" : "Save to wishlist"}
                  onClick={() => void toggleWishlist(doctor)}
                  className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    saved
                      ? "border-rose-200 bg-rose-50 text-rose-600"
                      : "border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:text-rose-500"
                  }`}
                >
                  <Heart
                    className={`size-4 ${saved ? "fill-rose-500 text-rose-500" : ""}`}
                  />
                </button>
              ) : null}
            </div>

            {doctor.department ? (
              <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                {doctor.department}
              </span>
            ) : null}

            <div className="flex items-center gap-1 pt-0.5 text-xs text-slate-600">
              {doctor.reviewCount > 0 && doctor.averageRating !== null ? (
                <>
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-semibold text-slate-800">
                    {doctor.averageRating.toFixed(1)}
                  </span>
                  <span>
                    ({doctor.reviewCount}{" "}
                    {doctor.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </>
              ) : (
                <span className="text-slate-500">No ratings yet</span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-1.5 border-t border-slate-100 pt-3 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <FileBadge className="size-4 shrink-0 text-teal-600/80" />
            <span className="truncate">
              BMDC: {doctor.licenseNumber || "..."}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <BriefcaseMedical className="size-4 shrink-0 text-teal-600/80" />
            <span className="truncate">
              Experience:{" "}
              {typeof doctor.experienceYears === "number"
                ? `${doctor.experienceYears} ${doctor.experienceYears === 1 ? "year" : "years"}`
                : "..."}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Building2 className="size-4 shrink-0 text-teal-600/80" />
            <span className="truncate">{doctor.clinic || "..."}</span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-teal-600/80" />
            <span className="truncate">{doctor.location || "..."}</span>
          </div>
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
          <Link href={`/doctors/${doctor.id}#book-slot`}>
            <Button type="button" variant="outline" size="sm">
              <CalendarClock className="size-3.5" />
              Book
            </Button>
          </Link>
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
