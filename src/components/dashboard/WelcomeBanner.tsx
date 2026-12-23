"use client";

import type { ReactNode } from "react";
import type { UserRole } from "@/types/auth";

interface WelcomeBannerProps {
  role: UserRole;
  portalLabel: string;
  userName: string;
  subtitle: string;
  actions?: ReactNode;
}

const ROLE_BANNER_STYLE: Record<
  UserRole,
  {
    wrapper: string;
    pill: string;
    dateText: string;
  }
> = {
  Customer: {
    wrapper:
      "border-teal-200 bg-linear-to-r from-teal-50 via-white to-teal-50/60",
    pill: "border-teal-200 bg-teal-50 text-teal-700",
    dateText: "text-teal-700",
  },
  operator: {
    wrapper:
      "border-sky-200 bg-linear-to-r from-sky-50 via-white to-sky-50/60",
    pill: "border-sky-200 bg-sky-50 text-sky-700",
    dateText: "text-sky-700",
  },
  admin: {
    wrapper:
      "border-amber-200 bg-linear-to-r from-amber-50 via-white to-amber-50/60",
    pill: "border-amber-200 bg-amber-50 text-amber-800",
    dateText: "text-amber-700",
  },
};

const getTimeGreeting = (hour: number): string => {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

export function WelcomeBanner({
  role,
  portalLabel,
  userName,
  subtitle,
  actions,
}: WelcomeBannerProps) {
  const now = new Date();
  const greeting = getTimeGreeting(now.getHours());
  const todayLabel = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const style = ROLE_BANNER_STYLE[role];

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5 shadow-xs sm:p-6 ${style.wrapper}`}
    >
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${style.pill}`}
          >
            {portalLabel}
          </span>
          <span className={`text-xs font-medium ${style.dateText}`}>
            {todayLabel}
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {greeting}, {userName}
        </h1>
        <p className="text-sm text-slate-600">{subtitle}</p>
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      ) : null}
    </div>
  );
}
