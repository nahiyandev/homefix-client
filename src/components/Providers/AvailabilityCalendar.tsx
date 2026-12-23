"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { ProviderApi } from "@/lib/api";
import type { AvailabilityDaySummary } from "@/types/auth";

interface AvailabilityCalendarProps {
  ProviderId: string;
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  refreshSignal?: number;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const formatMonthKey = (year: number, monthIndex: number): string =>
  `${year}-${String(monthIndex + 1).padStart(2, "0")}`;

export function AvailabilityCalendar({
  ProviderId,
  selectedDate,
  onSelectDate,
  refreshSignal = 0,
}: AvailabilityCalendarProps) {
  const { t } = useLanguage();
  const initialDate = selectedDate ? new Date(`${selectedDate}T00:00:00Z`) : new Date();
  const [viewYear, setViewYear] = useState(
    Number.isNaN(initialDate.getTime())
      ? new Date().getUTCFullYear()
      : initialDate.getUTCFullYear()
  );
  const [viewMonth, setViewMonth] = useState(
    Number.isNaN(initialDate.getTime())
      ? new Date().getUTCMonth()
      : initialDate.getUTCMonth()
  );
  const [daysMap, setDaysMap] = useState<
    Record<string, AvailabilityDaySummary>
  >({});
  const [loading, setLoading] = useState(false);

  const monthKey = formatMonthKey(viewYear, viewMonth);

  useEffect(() => {
    let active = true;
    const loadMonth = async () => {
      setLoading(true);
      try {
        const res = await ProviderApi.availability(ProviderId, monthKey);
        if (active) {
          setDaysMap(res.days || {});
        }
      } catch {
        if (active) {
          setDaysMap({});
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    void loadMonth();
    return () => {
      active = false;
    };
  }, [ProviderId, monthKey, refreshSignal]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(Date.UTC(viewYear, viewMonth, 1));
    const startWeekday = firstDay.getUTCDay();
    const totalDays = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();

    const cells: Array<{ day: number; dateStr: string } | null> = [];
    for (let i = 0; i < startWeekday; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= totalDays; day += 1) {
      cells.push({
        day,
        dateStr: `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthLabel = new Date(Date.UTC(viewYear, viewMonth, 1)).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric", timeZone: "UTC" }
  );

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
          <CalendarDays className="size-3.5 text-teal-600" />
          {t.booking.availabilityCalendar} &middot; {monthLabel}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={goPrevMonth}
            className="inline-flex size-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={goNextMonth}
            className="inline-flex size-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-500">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="py-1">
            {wd}
          </div>
        ))}
      </div>

      <div
        className={`grid grid-cols-7 gap-1 transition-opacity ${
          loading ? "opacity-60" : "opacity-100"
        }`}
      >
        {calendarCells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-9" />;
          }
          const summary = daysMap[cell.dateStr];
          const hasFree = Boolean(summary && summary.free > 0);
          const allBooked = Boolean(summary && summary.total > 0 && summary.free === 0);
          const isSelected = cell.dateStr === selectedDate;

          return (
            <button
              key={cell.dateStr}
              type="button"
              disabled={!summary}
              onClick={() => onSelectDate(cell.dateStr)}
              title={
                summary
                  ? `${cell.dateStr}: ${summary.free} free, ${summary.booked} booked`
                  : `${cell.dateStr}: No slots`
              }
              className={`flex h-9 flex-col items-center justify-center rounded-lg border text-xs font-semibold transition-all ${
                isSelected
                  ? "border-teal-600 bg-teal-600 text-white shadow-xs"
                  : hasFree
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-500"
                    : allBooked
                      ? "border-slate-200 bg-slate-100 text-slate-500 hover:border-slate-300"
                      : "cursor-default border-transparent bg-white text-slate-300"
              }`}
            >
              <span>{cell.day}</span>
              {summary && summary.total > 0 ? (
                <span
                  className={`size-1.5 rounded-full ${
                    isSelected
                      ? "bg-white"
                      : hasFree
                        ? "bg-emerald-500"
                        : "bg-slate-400"
                  }`}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-emerald-500" />
          {t.booking.freeSlotsLegend}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-slate-400" />
          {t.booking.allBookedLegend}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full border border-slate-300 bg-white" />
          {t.booking.noSlotsLegend}
        </span>
      </div>
    </div>
  );
}
