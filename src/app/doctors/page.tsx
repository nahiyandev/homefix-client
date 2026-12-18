"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Stethoscope,
} from "lucide-react";
import { DoctorCard } from "@/components/doctors/DoctorCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, doctorApi } from "@/lib/api";
import type { DepartmentSummary, Doctor } from "@/types/auth";

const PAGE_LIMIT = 6;

const getWindowedPages = (
  currentPage: number,
  totalPages: number
): Array<number | "ellipsis-left" | "ellipsis-right"> => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const pages: Array<number | "ellipsis-left" | "ellipsis-right"> = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    pages.push("ellipsis-left");
  }

  for (let p = windowStart; p <= windowEnd; p += 1) {
    pages.push(p);
  }

  if (windowEnd < totalPages - 1) {
    pages.push("ellipsis-right");
  }

  pages.push(totalPages);
  return pages;
};

type SortOption = "rating-desc" | "fee-asc" | "fee-desc" | "createdAt-desc";

const parseSortParam = (raw: string | null): SortOption => {
  if (
    raw === "fee-asc" ||
    raw === "fee-desc" ||
    raw === "rating-desc" ||
    raw === "createdAt-desc"
  ) {
    return raw;
  }
  return "rating-desc";
};

const parsePageParam = (raw: string | null): number => {
  const parsed = Number.parseInt(raw || "1", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
};

const buildFilterQueryString = (params: {
  search: string;
  department: string;
  location: string;
  minFee: string;
  maxFee: string;
  sort: SortOption;
  page: number;
}): string => {
  const query = new URLSearchParams();
  if (params.search.trim()) query.set("search", params.search.trim());
  if (params.department && params.department !== "all") {
    query.set("department", params.department);
  }
  if (params.location.trim()) query.set("location", params.location.trim());
  if (params.minFee.trim()) query.set("minFee", params.minFee.trim());
  if (params.maxFee.trim()) query.set("maxFee", params.maxFee.trim());
  if (params.sort !== "rating-desc") query.set("sort", params.sort);
  if (params.page > 1) query.set("page", String(params.page));
  return query.toString();
};

function DoctorsDirectoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [department, setDepartment] = useState(
    () => searchParams.get("department") || "all"
  );
  const [location, setLocation] = useState(
    () => searchParams.get("location") || ""
  );
  const [minFee, setMinFee] = useState(() => searchParams.get("minFee") || "");
  const [maxFee, setMaxFee] = useState(() => searchParams.get("maxFee") || "");
  const [sort, setSort] = useState<SortOption>(() =>
    parseSortParam(searchParams.get("sort"))
  );
  const [page, setPage] = useState(() =>
    parsePageParam(searchParams.get("page"))
  );

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadDepartments = async () => {
      try {
        const res = await doctorApi.departments();
        if (active) {
          setDepartments(res.departments);
        }
      } catch {
        // Keep department list empty if request fails
      }
    };
    void loadDepartments();
    return () => {
      active = false;
    };
  }, []);

  const paramsKey = searchParams.toString();
  const [prevParamsKey, setPrevParamsKey] = useState(paramsKey);

  // Sync URL query param changes (e.g. clicking a department link in Footer/Navbar or browser back/forward)
  if (prevParamsKey !== paramsKey) {
    setPrevParamsKey(paramsKey);
    setSearch(searchParams.get("search") || "");
    setDepartment(searchParams.get("department") || "all");
    setLocation(searchParams.get("location") || "");
    setMinFee(searchParams.get("minFee") || "");
    setMaxFee(searchParams.get("maxFee") || "");
    setSort(parseSortParam(searchParams.get("sort")));
    setPage(parsePageParam(searchParams.get("page")));
  }

  // Write active filters, sort, and page back into the URL so views are shareable & bookmarkable
  useEffect(() => {
    const nextQs = buildFilterQueryString({
      search,
      department,
      location,
      minFee,
      maxFee,
      sort,
      page,
    });
    if (nextQs === paramsKey) {
      return;
    }

    const timer = setTimeout(() => {
      router.replace(nextQs ? `/doctors?${nextQs}` : "/doctors", {
        scroll: false,
      });
    }, 180);

    return () => clearTimeout(timer);
  }, [department, location, maxFee, minFee, page, paramsKey, router, search, sort]);

  const fetchDoctors = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await doctorApi.list({
        search,
        department,
        location,
        minFee,
        maxFee,
        sort,
        page,
        pageSize: PAGE_LIMIT,
      });

      // Safe fallback when URL ?page= exceeds available totalPages
      if (data.pagination.totalPages > 0 && page > data.pagination.totalPages) {
        setPage(data.pagination.totalPages);
        return;
      }

      setDoctors(data.data);
      setTotal(data.pagination.totalItems);
      setTotalPages(data.pagination.totalPages);
      setHasNext(data.pagination.hasNext);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load specialists. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [department, location, maxFee, minFee, page, search, sort]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchDoctors();
    }, 180);

    return () => clearTimeout(timer);
  }, [fetchDoctors]);

  const hasActiveFilters = Boolean(
    search.trim() ||
      department !== "all" ||
      location.trim() ||
      minFee.trim() ||
      maxFee.trim() ||
      sort !== "rating-desc"
  );

  const handleReset = () => {
    setSearch("");
    setDepartment("all");
    setLocation("");
    setMinFee("");
    setMaxFee("");
    setSort("rating-desc");
    setPage(1);
    router.replace("/doctors");
  };

  const startItem = total === 0 ? 0 : (page - 1) * PAGE_LIMIT + 1;
  const endItem = Math.min(page * PAGE_LIMIT, total);

  return (
    <main className="flex-1 bg-slate-50/60">
      <section className="border-b border-teal-100 bg-gradient-to-b from-teal-50/70 to-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Specialist Directory
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Find Verified Medical Specialists
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Filter verified doctors by department, consultation fee range, and
            city to find the right care for your needs.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Filters panel */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <SlidersHorizontal className="size-4 text-teal-600" />
              Search &amp; Filter Specialists
            </div>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="gap-1.5 text-teal-700 hover:bg-teal-50 hover:text-teal-800"
              >
                <RotateCcw className="size-3.5" />
                Reset filters
              </Button>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="doctor-search">Search</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="doctor-search"
                  type="text"
                  placeholder="Doctor name or department..."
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
              <Label htmlFor="doctor-department">Department</Label>
              <select
                id="doctor-department"
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setPage(1);
                }}
                className="flex h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="all">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept.name} value={dept.name}>
                    {dept.name} ({dept.doctorCount})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doctor-location">Location</Label>
              <Input
                id="doctor-location"
                type="text"
                placeholder="e.g. Dhaka"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label htmlFor="doctor-min-fee">Min Fee (৳)</Label>
                <Input
                  id="doctor-min-fee"
                  type="number"
                  min={0}
                  placeholder="500"
                  value={minFee}
                  onChange={(e) => {
                    setMinFee(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doctor-max-fee">Max Fee (৳)</Label>
                <Input
                  id="doctor-max-fee"
                  type="number"
                  min={0}
                  placeholder="1500"
                  value={maxFee}
                  onChange={(e) => {
                    setMaxFee(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doctor-sort">Sort By</Label>
              <select
                id="doctor-sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as SortOption);
                  setPage(1);
                }}
                className="flex h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="rating-desc">Top Rated</option>
                <option value="createdAt-desc">Newest</option>
                <option value="fee-asc">Fee: Low to High</option>
                <option value="fee-desc">Fee: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results header */}
        <div className="mt-6 flex items-center justify-between text-sm text-slate-600">
          <p>
            {isLoading
              ? "Searching specialists..."
              : total === 0
                ? "0 specialists found"
                : `Showing ${startItem}–${endItem} of ${total} verified specialists`}
          </p>
          {!isLoading && total > 0 ? (
            <p className="text-xs text-slate-500">
              Page {page} of {totalPages}
            </p>
          ) : null}
        </div>

        {/* Results grid */}
        {isLoading ? (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: PAGE_LIMIT }).map((_, index) => (
              <div
                key={index}
                className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center gap-3.5">
                  <div className="size-16 rounded-full bg-slate-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 rounded bg-slate-200" />
                    <div className="h-3 w-1/2 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="mt-6 space-y-2.5">
                  <div className="h-3.5 w-full rounded bg-slate-100" />
                  <div className="h-3.5 w-2/3 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
            {error}
          </div>
        ) : doctors.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-teal-50 text-teal-600">
              <Stethoscope className="size-6" />
            </span>
            <h2 className="text-lg font-semibold text-slate-900">
              {hasActiveFilters
                ? "No specialists match your filters"
                : "No specialists are available yet"}
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              {hasActiveFilters
                ? "Try broadening your fee range, clearing the city filter, or browsing all medical departments."
                : "Verified doctors will appear here once they register and are approved on SafeCare."}
            </p>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                className="mt-2"
              >
                Reset All Filters
              </Button>
            ) : (
              <Link href="/register" className="mt-2">
                <Button type="button" variant="outline">
                  Register as a Doctor
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 ? (
              <div className="mt-8 flex items-center justify-center gap-2">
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

                {getWindowedPages(page, totalPages).map((entry) =>
                  typeof entry === "number" ? (
                    <Button
                      key={entry}
                      type="button"
                      size="sm"
                      variant={entry === page ? "default" : "outline"}
                      onClick={() => setPage(entry)}
                    >
                      {entry}
                    </Button>
                  ) : (
                    <span
                      key={entry}
                      aria-hidden="true"
                      className="px-1.5 text-sm text-slate-400 select-none"
                    >
                      &hellip;
                    </span>
                  )
                )}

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
      </section>
    </main>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center px-4 py-16 text-sm text-slate-500">
          Loading specialists...
        </main>
      }
    >
      <DoctorsDirectoryContent />
    </Suspense>
  );
}
