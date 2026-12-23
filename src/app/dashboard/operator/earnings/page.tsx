"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  CalendarDays,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/components/dashboard/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError, operatorApi } from "@/lib/api";
import type { OperatorAnalytics } from "@/types/auth";

export default function OperatorEarningsPage() {
  const [analytics, setAnalytics] = useState<OperatorAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadEarnings = async () => {
      setIsLoading(true);
      try {
        const res = await operatorApi.analytics();
        if (active) {
          setAnalytics(res.analytics);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load earnings data."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadEarnings();

    return () => {
      active = false;
    };
  }, []);

  const summaryCards = [
    {
      label: "Total Revenue",
      value: `৳${(analytics?.totalRevenue ?? 0).toLocaleString()}`,
      note:
        typeof analytics?.completedRevenue === "number"
          ? `৳${analytics.completedRevenue.toLocaleString()} from completed consultations`
          : "From all paid transactions",
      icon: Wallet,
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Revenue This Month",
      value: `৳${(analytics?.monthlyRevenue ?? 0).toLocaleString()}`,
      note: "Current calendar month",
      icon: TrendingUp,
      accent: "bg-teal-50 text-teal-700",
    },
    {
      label: "Completed Consultations",
      value: String(analytics?.completedCount ?? 0),
      note: "Total visits marked completed",
      icon: CalendarCheck,
      accent: "bg-sky-50 text-sky-700",
    },
    {
      label: "Average Rating",
      value:
        analytics &&
        analytics.reviewCount > 0 &&
        analytics.averageRating !== null
          ? `${analytics.averageRating.toFixed(1)} / 5.0`
          : "No ratings yet",
      note:
        analytics && analytics.reviewCount > 0
          ? `Based on ${analytics.reviewCount} Customer ${analytics.reviewCount === 1 ? "review" : "reviews"}`
          : "Reviews appear after Customers rate completed visits",
      icon: Star,
      accent: "bg-amber-50 text-amber-700",
    },
  ];

  const breakdown = analytics?.dailyBreakdown ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Practice Revenue
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Earnings &amp; Performance
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Live revenue aggregated from paid consultation transactions.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card
                key={card.label}
                className="border-slate-200 bg-white shadow-xs"
              >
                <CardContent className="flex items-start justify-between gap-3 pt-5">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {card.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                      {card.value}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {card.note}
                    </p>
                  </div>
                  <span
                    className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${card.accent}`}
                  >
                    <Icon className="size-5" />
                  </span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-slate-900">
            Daily Revenue Breakdown
          </CardTitle>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <div className="h-12 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-12 animate-pulse rounded-lg bg-slate-100" />
            </div>
          ) : breakdown.length === 0 ? (
            <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-slate-200 px-6 py-12 text-center">
              <CalendarDays className="size-8 text-slate-400" />
              <p className="text-sm font-medium text-slate-800">
                No paid transactions yet
              </p>
              <p className="max-w-md text-xs text-slate-500">
                Daily totals appear here automatically as Customers complete
                consultation payments.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-100">
              {breakdown.map((row) => (
                <div
                  key={row.date}
                  className="flex items-center justify-between gap-4 px-4 py-3.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {formatDate(row.date)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {row.consultations}{" "}
                      {row.consultations === 1
                        ? "paid transaction"
                        : "paid transactions"}
                    </p>
                  </div>
                  <span className="text-base font-bold text-emerald-700">
                    ৳{row.revenue.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
