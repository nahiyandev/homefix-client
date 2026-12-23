"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseMedical,
  Building2,
  FileBadge,
  Heart,
  MapPin,
  Star,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import type { Provider } from "@/types/auth";

interface ProviderCardProps {
  Provider: Provider;
}

const getInitials = (name: string): string => {
  const cleaned = name.replace(/^Dr\.?\s+/i, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export function ProviderCard({ Provider }: ProviderCardProps) {
  const { user } = useAuth();
  const { isSaved, toggleWishlist, togglingId } = useWishlist();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const showWishlistButton = user?.role === "Customer";
  const saved = isSaved(Provider.id);
  const isToggling = togglingId === Provider.id;
  const hasPhoto = Boolean(
    Provider.profileImage && Provider.profileImage !== failedSrc
  );

  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-2xl border-slate-200/80 bg-white py-0 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-xl">
      {/* Top Large 4:3 Photo Banner */}
      <div className="relative aspect-4/3 w-full overflow-hidden bg-linear-to-br from-teal-50 via-slate-50 to-teal-100/70">
        <Link
          href={`/Providers/${Provider.id}`}
          aria-label={`View ${Provider.name}'s profile`}
          className="block size-full"
        >
          {hasPhoto && Provider.profileImage ? (
            <Image
              src={Provider.profileImage}
              alt={Provider.name}
              fill
              loading="lazy"
              unoptimized
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              onError={() => setFailedSrc(Provider.profileImage ?? null)}
              className="object-cover object-[center_20%] transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 transition-transform duration-500 ease-out group-hover:scale-105">
              <span className="inline-flex size-20 items-center justify-center rounded-full border-2 border-teal-200 bg-white/90 text-2xl font-bold tracking-tight text-teal-700 shadow-sm">
                {getInitials(Provider.name)}
              </span>
              <Stethoscope className="size-4 text-teal-600/60" />
            </div>
          )}
        </Link>

        {/* Subtle bottom contrast scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-slate-900/40 via-slate-900/10 to-transparent"
        />

        {/* Top-left overlay badges: Department + Verified */}
        <div className="pointer-events-none absolute left-3 top-3 flex max-w-[78%] flex-wrap items-center gap-1.5">
          {Provider.department ? (
            <span className="truncate rounded-full border border-white/80 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-teal-800 shadow-xs backdrop-blur-sm">
              {Provider.department}
            </span>
          ) : null}
          {Provider.isVerified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
              <BadgeCheck className="size-3.5" />
              Verified
            </span>
          ) : null}
        </div>

        {/* Top-right Wishlist heart */}
        {showWishlistButton ? (
          <button
            type="button"
            disabled={isToggling}
            aria-label={
              saved
                ? `Remove ${Provider.name} from wishlist`
                : `Save ${Provider.name} to wishlist`
            }
            title={saved ? "Remove from wishlist" : "Save to wishlist"}
            onClick={() => void toggleWishlist(Provider)}
            className={`absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-all ${
              saved
                ? "border-rose-200 bg-rose-50/95 text-rose-600"
                : "border-white/80 bg-white/90 text-slate-500 hover:scale-105 hover:border-rose-200 hover:text-rose-500"
            }`}
          >
            <Heart
              className={`size-4 ${saved ? "fill-rose-500 text-rose-500" : ""}`}
            />
          </button>
        ) : null}

        {/* Bottom-left Available Today indicator (real slot data only) */}
        {Provider.availableToday ? (
          <div className="pointer-events-none absolute bottom-3 left-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-sm">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-200" />
              Available today
              {Provider.nextSlotTimeToday ? ` · ${Provider.nextSlotTimeToday}` : ""}
            </span>
          </div>
        ) : null}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          <div>
            <div className="flex items-center gap-1.5">
              <Link
                href={`/Providers/${Provider.id}`}
                className="truncate text-lg font-bold tracking-tight text-slate-900 transition-colors hover:text-teal-700"
              >
                {Provider.name}
              </Link>
              {Provider.isVerified ? (
                <BadgeCheck
                  aria-label="Verified Specialist"
                  className="size-4.5 shrink-0 text-teal-600"
                />
              ) : null}
            </div>

            {Provider.department ? (
              <p className="mt-0.5 text-xs font-medium text-teal-700">
                {Provider.department}
              </p>
            ) : null}

            {/* Real rating from reviews */}
            <div className="mt-2 flex items-center gap-1.5 text-xs">
              {Provider.reviewCount > 0 && Provider.averageRating !== null ? (
                <>
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    {Provider.averageRating.toFixed(1)}
                  </span>
                  <span className="text-slate-500">
                    ({Provider.reviewCount}{" "}
                    {Provider.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </>
              ) : (
                <span className="text-slate-500">No ratings yet</span>
              )}
            </div>
          </div>

          {/* Real optional credentials & clinic/location — only shown when set */}
          {(Provider.clinic ||
            Provider.location ||
            Provider.licenseNumber ||
            typeof Provider.experienceYears === "number") ? (
            <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
              {Provider.clinic ? (
                <div className="flex items-center gap-2">
                  <Building2 className="size-3.5 shrink-0 text-teal-600" />
                  <span className="truncate">{Provider.clinic}</span>
                </div>
              ) : null}

              {Provider.location ? (
                <div className="flex items-center gap-2">
                  <MapPin className="size-3.5 shrink-0 text-teal-600" />
                  <span className="truncate">{Provider.location}</span>
                </div>
              ) : null}

              {typeof Provider.experienceYears === "number" ||
              Provider.licenseNumber ? (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {typeof Provider.experienceYears === "number" ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      <BriefcaseMedical className="size-3 text-teal-600" />
                      {Provider.experienceYears}{" "}
                      {Provider.experienceYears === 1 ? "yr exp" : "yrs exp"}
                    </span>
                  ) : null}
                  {Provider.licenseNumber ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      <FileBadge className="size-3 text-teal-600" />
                      {Provider.licenseNumber}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Footer: Fee + View & Book */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            <p className="text-[11px] font-medium tracking-wide text-slate-500 uppercase">
              Consultation Fee
            </p>
            <p className="text-xl font-bold tracking-tight text-teal-700">
              {typeof Provider.consultationFee === "number"
                ? `৳${Provider.consultationFee.toLocaleString()}`
                : "Contact clinic"}
            </p>
          </div>

          <Link href={`/Providers/${Provider.id}`}>
            <Button
              type="button"
              size="sm"
              className="gap-1.5 rounded-xl bg-teal-600 px-4 text-white hover:bg-teal-700"
            >
              View &amp; Book
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
