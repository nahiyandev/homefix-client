"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownUp,
  BadgeCheck,
  BarChart3,
  Star,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import { ProviderAvatar } from "@/components/Providers/ProviderAvatar";
import { Card, CardContent } from "@/components/ui/card";
import { ApiError, adminApi } from "@/lib/api";
import type { ProviderPerformanceRow } from "@/types/auth";

type SortKey = "revenue" | "rating" | "completed" | "Customers";

const SORT_OPTIONS: Array<{ key: SortKey; label: string }> = [
  { key: "revenue", label: "Highest Revenue" },
  { key: "rating", label: "Highest Rating" },
  { key: "completed", label: "Most Completed" },
  { key: "Customers", label: "Most Customers" },
];

export default function AdminProviderPerformancePage() {
  const [rows, setRows] = useState<ProviderPerformanceRow[]>([]);
  const [sortBy, setSortBy] = useState<SortKey>("revenue");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadPerformance = async () => {
      setIsLoading(true);
      try {
        const res = await adminApi.ProviderPerformance(sortBy);
        if (active) {
          setRows(res.Providers || []);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load Provider performance report."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    void loadPerformance();
    return () => {
      active = false;
    };
  }, [sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-linear-to-r from-amber-50 via-white to-amber-50/60 p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-amber-800 uppercase">
            Analytics Report
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Provider Performance Report
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time MongoDB aggregation of each specialist&apos;s rating,
            completed consultations, unique Customers, and paid revenue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <ArrowDownUp className="size-3.5" />
            Sort:
          </span>
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setSortBy(opt.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                sortBy === opt.key
                  ? "bg-amber-600 text-white shadow-2xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </CardContent>
        </Card>
      ) : rows.length === 0 ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <BarChart3 className="size-10 text-amber-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              No specialist performance data yet
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              Performance metrics appear automatically as Providers complete
              consultations and receive approved reviews.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden rounded-2xl border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Specialist</th>
                  <th className="px-4 py-3.5 font-semibold">Department</th>
                  <th className="px-4 py-3.5 font-semibold">Rating</th>
                  <th className="px-4 py-3.5 font-semibold">Completed</th>
                  <th className="px-4 py-3.5 font-semibold">Total Customers</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Total Revenue
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((doc) => (
                  <tr key={doc.id} className="hover:bg-amber-50/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <ProviderAvatar
                          name={doc.name}
                          src={doc.profileImage}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                            <span className="truncate">{doc.name}</span>
                            {doc.isVerified ? (
                              <BadgeCheck className="size-4 shrink-0 text-teal-600" />
                            ) : null}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {doc.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <Stethoscope className="size-3.5 text-amber-600" />
                        {doc.department || "..."}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      {doc.averageRating !== null && doc.reviewCount > 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                          <Star className="size-3.5 fill-amber-400 text-amber-400" />
                          {doc.averageRating.toFixed(1)}
                          <span className="text-xs font-normal text-slate-500">
                            ({doc.reviewCount})
                          </span>
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">
                          No ratings
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-900 tabular-nums">
                      {doc.completedCount}
                      <span className="ml-1 text-xs font-normal text-slate-500">
                        / {doc.totalBookings}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-900 tabular-nums">
                      {doc.totalCustomers}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-bold text-slate-900 tabular-nums">
                      ৳{doc.totalRevenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
