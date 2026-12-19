"use client";

export function DashboardSkeleton({ metricCount = 4 }: { metricCount?: number }) {
  const gridCols =
    metricCount >= 6
      ? "sm:grid-cols-2 lg:grid-cols-3"
      : metricCount === 5
        ? "sm:grid-cols-2 lg:grid-cols-5"
        : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      {/* Welcome banner skeleton */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2.5">
            <div className="h-5 w-44 animate-pulse rounded-full bg-slate-100" />
            <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-4 w-80 max-w-full animate-pulse rounded bg-slate-100" />
          </div>
          <div className="h-10 w-36 animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>

      {/* Hero / Progress skeleton */}
      <div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />

      {/* Metric cards skeleton */}
      <div className={`grid gap-4 ${gridCols}`}>
        {Array.from({ length: metricCount }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-24 animate-pulse rounded bg-slate-100" />
              <div className="size-9 animate-pulse rounded-xl bg-slate-100" />
            </div>
            <div className="mt-4 h-7 w-28 animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </div>

      {/* Two-column content skeleton */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
      </div>
    </div>
  );
}
