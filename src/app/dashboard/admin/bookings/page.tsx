"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  RotateCcw,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import {
  BookingStatusBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi, ApiError, ProviderApi } from "@/lib/api";
import type { AdminBooking, Provider } from "@/types/auth";

const PAGE_SIZE = 10;

export default function AdminBookingsPage() {
  const [Bookings, setBookings] = useState<AdminBooking[]>([]);
  const [Providers, setProviders] = useState<Provider[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [ProviderFilter, setProviderFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [exportingCsv, setExportingCsv] = useState(false);

  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      await adminApi.exportCsv("Bookings");
      toast.success("Bookings CSV exported.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to export Bookings CSV."
      );
    } finally {
      setExportingCsv(false);
    }
  };

  useEffect(() => {
    let active = true;
    const loadProviders = async () => {
      try {
        const res = await ProviderApi.list({ page: 1, pageSize: 50 });
        if (active) {
          setProviders(res.data);
        }
      } catch {
        // Provider filter remains optional if list fails
      }
    };
    void loadProviders();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const timer = setTimeout(() => {
      const loadBookings = async () => {
        setIsLoading(true);
        try {
          const res = await adminApi.Bookings({
            status: statusFilter,
            date: dateFilter || undefined,
            Provider: ProviderFilter,
            search,
            page,
            pageSize: PAGE_SIZE,
          });
          if (active) {
            setBookings(res.data);
            setTotalItems(res.pagination.totalItems);
            setTotalPages(res.pagination.totalPages);
            setHasNext(res.pagination.hasNext);
          }
        } catch (error) {
          if (active) {
            toast.error(
              error instanceof ApiError
                ? error.message
                : "Failed to load system bookings."
            );
          }
        } finally {
          if (active) {
            setIsLoading(false);
          }
        }
      };

      void loadBookings();
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [dateFilter, ProviderFilter, page, search, statusFilter]);

  const hasFilters = Boolean(
    search.trim() ||
      statusFilter !== "all" ||
      dateFilter ||
      ProviderFilter !== "all"
  );

  const handleReset = () => {
    setSearch("");
    setStatusFilter("all");
    setDateFilter("");
    setProviderFilter("all");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Booking Oversight
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            All Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor every consultation booked across HomeFix with status,
            schedule, and payment details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
            <CalendarCheck className="size-3.5 text-teal-600" />
            {totalItems} {totalItems === 1 ? "booking" : "bookings"}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={exportingCsv}
            onClick={() => void handleExportCsv()}
            className="gap-1.5 border-amber-200 bg-white text-amber-800 hover:bg-amber-50"
          >
            {exportingCsv ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Download className="size-3.5" />
            )}
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filters bar */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardContent className="space-y-4 pt-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="booking-search">Search Customer or Provider</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="booking-search"
                  type="text"
                  placeholder="Name..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="booking-status">Status</Label>
              <select
                id="booking-status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="flex h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="all">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="In-Progress">In-Progress</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="booking-Provider">Specialist</Label>
              <select
                id="booking-Provider"
                value={ProviderFilter}
                onChange={(e) => {
                  setProviderFilter(e.target.value);
                  setPage(1);
                }}
                className="flex h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="all">All Specialists</option>
                {Providers.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="booking-date">Consultation Date</Label>
              <Input
                id="booking-date"
                type="date"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          {hasFilters ? (
            <div className="flex justify-end">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleReset}
                className="gap-1.5 text-teal-700 hover:bg-teal-50 hover:text-teal-800"
              >
                <RotateCcw className="size-3.5" />
                Reset filters
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Bookings table */}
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
      ) : Bookings.length === 0 ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-2.5 px-6 py-14 text-center">
            <CalendarCheck className="size-9 text-teal-600" />
            <h2 className="text-base font-semibold text-slate-900">
              No bookings found
            </h2>
            <p className="text-sm text-slate-500">
              {hasFilters
                ? "No Bookings match your active filters."
                : "Booked consultations will appear here automatically."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Customer</th>
                    <th className="px-5 py-3.5 font-semibold">Specialist</th>
                    <th className="px-5 py-3.5 font-semibold">Date</th>
                    <th className="px-5 py-3.5 font-semibold">Slot</th>
                    <th className="px-5 py-3.5 font-semibold">Fee</th>
                    <th className="px-5 py-3.5 font-semibold">Payment</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Bookings.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {item.Customer?.name || "Unknown Customer"}
                        </p>
                        {item.Customer?.email ? (
                          <p className="text-xs text-slate-500">
                            {item.Customer.email}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {item.Provider?.name || "Unknown Specialist"}
                        </p>
                        {item.Provider?.department ? (
                          <p className="text-xs text-teal-700">
                            {item.Provider.department}
                          </p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600">
                        {formatDate(item.date)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs font-medium text-slate-700">
                        {item.slotTime}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-teal-800">
                        ৳{item.consultationFee.toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <PaymentStatusBadge status={item.paymentStatus} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <BookingStatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="gap-1"
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <span className="px-2 text-xs text-slate-600">
                Page {page} of {totalPages} ({totalItems} total)
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="gap-1"
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
