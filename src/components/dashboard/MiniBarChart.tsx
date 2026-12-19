"use client";

import { useState } from "react";
import type { DailyMetricPoint } from "@/types/auth";

export type ChartTone = "teal" | "sky" | "amber";

interface MiniBarChartProps {
  title: string;
  subtitle?: string;
  data: DailyMetricPoint[];
  tone: ChartTone;
  defaultMetric?: "revenue" | "appointments";
  allowMetricSwitch?: boolean;
  defaultRange?: 7 | 30;
  emptyMessage?: string;
}

const TONE_CLASSES: Record<
  ChartTone,
  {
    bar: string;
    barHover: string;
    activeTab: string;
    badge: string;
  }
> = {
  teal: {
    bar: "bg-teal-500",
    barHover: "group-hover:bg-teal-600",
    activeTab: "bg-teal-600 text-white",
    badge: "bg-teal-50 text-teal-700 border-teal-200",
  },
  sky: {
    bar: "bg-sky-500",
    barHover: "group-hover:bg-sky-600",
    activeTab: "bg-sky-600 text-white",
    badge: "bg-sky-50 text-sky-700 border-sky-200",
  },
  amber: {
    bar: "bg-amber-500",
    barHover: "group-hover:bg-amber-600",
    activeTab: "bg-amber-600 text-white",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
  },
};

const formatShortDate = (isoDate: string): string => {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
};

export function MiniBarChart({
  title,
  subtitle,
  data,
  tone,
  defaultMetric = "revenue",
  allowMetricSwitch = true,
  defaultRange = 7,
  emptyMessage = "No recorded activity in this time window.",
}: MiniBarChartProps) {
  const [range, setRange] = useState<7 | 30>(defaultRange);
  const [metric, setMetric] = useState<"revenue" | "appointments">(
    defaultMetric
  );

  const palette = TONE_CLASSES[tone];
  const sliced = data.slice(-range);
  const values = sliced.map((point) =>
    metric === "revenue" ? point.revenue : point.appointments
  );
  const total = values.reduce((sum, val) => sum + val, 0);
  const maxValue = Math.max(...values, 0);

  const formatMetricValue = (val: number) =>
    metric === "revenue" ? `BDT ${val.toLocaleString()}` : `${val}`;

  const firstLabel = sliced[0] ? formatShortDate(sliced[0].date) : "";
  const midLabel = sliced[Math.floor(sliced.length / 2)]
    ? formatShortDate(sliced[Math.floor(sliced.length / 2)].date)
    : "";
  const lastLabel = sliced[sliced.length - 1]
    ? formatShortDate(sliced[sliced.length - 1].date)
    : "";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {subtitle ? (
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allowMetricSwitch ? (
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setMetric("revenue")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  metric === "revenue"
                    ? palette.activeTab
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Revenue
              </button>
              <button
                type="button"
                onClick={() => setMetric("appointments")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  metric === "appointments"
                    ? palette.activeTab
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Bookings
              </button>
            </div>
          ) : null}

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setRange(7)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                range === 7
                  ? palette.activeTab
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              7D
            </button>
            <button
              type="button"
              onClick={() => setRange(30)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                range === 30
                  ? palette.activeTab
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              30D
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Last {range} days{" "}
            {metric === "revenue" ? "revenue" : "appointments"}
          </p>
          <p className="mt-0.5 text-2xl font-bold text-slate-900">
            {formatMetricValue(total)}
          </p>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${palette.badge}`}
        >
          Peak day: {formatMetricValue(maxValue)}
        </span>
      </div>

      {sliced.length === 0 || maxValue === 0 ? (
        <div className="mt-5 flex h-36 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 text-center">
          <p className="text-xs font-medium text-slate-600">{emptyMessage}</p>
        </div>
      ) : (
        <div className="mt-5">
          <div
            className={`flex h-36 items-end ${
              range === 7 ? "gap-2.5 sm:gap-3" : "gap-1"
            } rounded-xl border border-slate-100 bg-slate-50/70 px-3 pb-2.5 pt-6`}
          >
            {sliced.map((point) => {
              const value =
                metric === "revenue" ? point.revenue : point.appointments;
              const pct =
                maxValue > 0 && value > 0
                  ? Math.max(8, Math.round((value / maxValue) * 100))
                  : 0;
              const dateLabel = formatShortDate(point.date);

              return (
                <div
                  key={point.date}
                  title={`${dateLabel}: ${formatMetricValue(value)}`}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end"
                >
                  <div className="pointer-events-none absolute -top-6 z-10 hidden whitespace-nowrap rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-white shadow-sm group-hover:block">
                    {dateLabel}: {formatMetricValue(value)}
                  </div>
                  <div
                    style={{ height: value > 0 ? `${pct}%` : "4px" }}
                    className={`w-full rounded-t-md transition-all duration-200 ${
                      value > 0
                        ? `${palette.bar} ${palette.barHover}`
                        : "bg-slate-200/70"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
            <span>{firstLabel}</span>
            <span>{midLabel}</span>
            <span>{lastLabel}</span>
          </div>
        </div>
      )}
    </section>
  );
}
