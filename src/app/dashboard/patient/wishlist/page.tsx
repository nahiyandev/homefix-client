"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  Heart,
  Loader2,
  MapPin,
  Star,
  Trash2,
} from "lucide-react";
import { ProviderAvatar } from "@/components/Providers/ProviderAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useWishlist } from "@/context/WishlistContext";

export default function CustomerWishlistPage() {
  const { savedProviders, isLoading, togglingId, removeFromWishlist } =
    useWishlist();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Saved Specialists
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Provider Wishlist
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Keep your preferred verified specialists handy for quick booking
            anytime.
          </p>
        </div>

        <Link href="/Providers">
          <Button type="button" variant="outline" className="gap-2">
            Browse Specialists
            <ArrowRight className="size-4" />
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : savedProviders.length === 0 ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-500">
              <Heart className="size-6" />
            </span>
            <h2 className="text-lg font-semibold text-slate-900">
              No saved specialists yet
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              Tap the heart icon on any Provider card or specialist profile to
              save them here for quick booking later.
            </p>
            <Link href="/Providers" className="mt-2">
              <Button type="button" className="gap-2">
                Find Specialists
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {savedProviders.map((Provider) => {
            const isRemoving = togglingId === Provider.id;

            return (
              <Card
                key={Provider.id}
                className="border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-sm"
              >
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <ProviderAvatar
                        name={Provider.name}
                        src={Provider.profileImage}
                        size="lg"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/Providers/${Provider.id}`}
                            className="truncate text-base font-semibold text-slate-900 hover:text-teal-700"
                          >
                            {Provider.name}
                          </Link>
                          {Provider.isVerified ? (
                            <BadgeCheck className="size-4 shrink-0 text-teal-600" />
                          ) : null}
                        </div>

                        {Provider.department ? (
                          <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                            {Provider.department}
                          </span>
                        ) : null}

                        <div className="flex items-center gap-1 text-xs text-slate-600">
                          {Provider.reviewCount > 0 &&
                          Provider.averageRating !== null ? (
                            <>
                              <Star className="size-3.5 fill-amber-400 text-amber-400" />
                              <span className="font-semibold text-slate-900">
                                {Provider.averageRating.toFixed(1)}
                              </span>
                              <span>
                                ({Provider.reviewCount}{" "}
                                {Provider.reviewCount === 1
                                  ? "review"
                                  : "reviews"}
                                )
                              </span>
                            </>
                          ) : (
                            <span className="text-slate-500">
                              No ratings yet
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={isRemoving}
                      aria-label={`Remove ${Provider.name} from wishlist`}
                      onClick={() =>
                        void removeFromWishlist(Provider.id, Provider.name)
                      }
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      {isRemoving ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                    </Button>
                  </div>

                  <div className="space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    {Provider.clinic ? (
                      <p className="flex items-center gap-1.5">
                        <Building2 className="size-3.5 text-teal-600" />
                        {Provider.clinic}
                      </p>
                    ) : null}
                    {Provider.location ? (
                      <p className="flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-teal-600" />
                        {Provider.location}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-slate-500">
                        Consultation Fee
                      </p>
                      <p className="text-base font-bold text-teal-700">
                        {typeof Provider.consultationFee === "number"
                          ? `৳${Provider.consultationFee.toLocaleString()}`
                          : "Contact clinic"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isRemoving}
                        onClick={() =>
                          void removeFromWishlist(Provider.id, Provider.name)
                        }
                        className="border-rose-200 text-rose-600 hover:bg-rose-50"
                      >
                        Remove
                      </Button>
                      <Link href={`/Providers/${Provider.id}#book-slot`}>
                        <Button type="button" size="sm" className="gap-1.5">
                          <CalendarClock className="size-3.5" />
                          Book
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
