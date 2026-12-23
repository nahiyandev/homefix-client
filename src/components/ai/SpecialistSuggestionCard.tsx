import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  CalendarClock,
  MapPin,
  Star,
} from "lucide-react";
import { ProviderAvatar } from "@/components/Providers/ProviderAvatar";
import { Button } from "@/components/ui/button";
import type { Provider } from "@/types/auth";

export function SpecialistSuggestionCard({ Provider }: { Provider: Provider }) {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-teal-100 bg-white p-3.5 shadow-2xs transition-colors hover:border-teal-300 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3 min-w-0">
        <ProviderAvatar
          name={Provider.name}
          src={Provider.profileImage}
          size="md"
        />

        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-1.5">
            <Link
              href={`/Providers/${Provider.id}`}
              className="truncate text-sm font-semibold text-slate-900 hover:text-teal-700"
            >
              {Provider.name}
            </Link>
            {Provider.isVerified ? (
              <BadgeCheck className="size-3.5 shrink-0 text-teal-600" />
            ) : null}
          </div>

          {Provider.department ? (
            <span className="inline-block rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800">
              {Provider.department}
            </span>
          ) : null}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 pt-0.5 text-xs text-slate-600">
            {Provider.clinic ? (
              <span className="inline-flex items-center gap-1 truncate">
                <Building2 className="size-3 text-teal-600" />
                {Provider.clinic}
              </span>
            ) : null}
            {Provider.location ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3 text-teal-600" />
                {Provider.location}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              {Provider.reviewCount > 0 && Provider.averageRating !== null ? (
                <>
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                  {Provider.averageRating.toFixed(1)} ({Provider.reviewCount})
                </>
              ) : (
                <span className="text-slate-500">No ratings yet</span>
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 pt-2.5 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        <span className="text-sm font-bold text-teal-800">
          {typeof Provider.consultationFee === "number"
            ? `৳${Provider.consultationFee.toLocaleString()}`
            : "Fee on profile"}
        </span>
        <Link href={`/Providers/${Provider.id}#book-slot`}>
          <Button type="button" size="sm" className="gap-1.5">
            <CalendarClock className="size-3.5" />
            Book
          </Button>
        </Link>
      </div>
    </div>
  );
}
