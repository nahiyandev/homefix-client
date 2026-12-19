"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Bell,
  CalendarCheck,
  CheckCheck,
  CreditCard,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { notificationApi } from "@/lib/api";
import type { NotificationItem, NotificationType, UserRole } from "@/types/auth";

const ROLE_BELL_ACCENT: Record<UserRole, string> = {
  patient: "hover:text-teal-600 focus-visible:ring-teal-500",
  operator: "hover:text-sky-600 focus-visible:ring-sky-500",
  admin: "hover:text-amber-600 focus-visible:ring-amber-500",
};

const TYPE_ICON_STYLE: Record<
  NotificationType,
  { bg: string; icon: typeof Bell }
> = {
  booking_created: {
    bg: "bg-sky-50 text-sky-600 border-sky-200",
    icon: CalendarCheck,
  },
  payment_received: {
    bg: "bg-emerald-50 text-emerald-600 border-emerald-200",
    icon: CreditCard,
  },
  doctor_verified: {
    bg: "bg-amber-50 text-amber-600 border-amber-200",
    icon: BadgeCheck,
  },
  appointment_updated: {
    bg: "bg-teal-50 text-teal-600 border-teal-200",
    icon: Sparkles,
  },
};

const formatRelativeTime = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

export function NotificationBell() {
  const router = useRouter();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const loadNotifications = useCallback(async (silent = true) => {
    if (!silent) setLoading(true);
    try {
      const res = await notificationApi.list(20);
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch {
      // Non-blocking UI badge
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const run = async () => {
      try {
        const res = await notificationApi.list(20);
        if (!active) return;
        setNotifications(res.notifications);
        setUnreadCount(res.unreadCount);
      } catch {
        // Ignore background poll error
      }
    };

    void run();
    const timer = window.setInterval(() => {
      void run();
    }, 45000);

    const handleFocus = () => {
      void run();
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", handleFocus);
    };
  }, [user]);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  if (!user) {
    return null;
  }

  const handleToggle = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      void loadNotifications(notifications.length > 0);
    }
  };

  const handleItemClick = async (item: NotificationItem) => {
    if (!item.isRead) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      try {
        await notificationApi.markRead(item.id);
      } catch {
        // Re-sync silently next poll
      }
    }

    setOpen(false);
    if (item.link) {
      router.push(item.link);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || markingAll) return;
    setMarkingAll(true);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try {
      await notificationApi.markAllRead();
    } catch {
      void loadNotifications(true);
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : "Notifications"
        }
        aria-expanded={open}
        aria-haspopup="menu"
        className={`relative inline-flex size-9 items-center justify-center rounded-full text-slate-600 transition-colors focus-visible:ring-2 focus-visible:outline-none ${ROLE_BELL_ACCENT[user.role]}`}
      >
        <Bell className="size-4.5" />
        {unreadCount > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-4.5 items-center justify-center rounded-full bg-rose-600 px-1 py-0.5 text-[10px] font-bold leading-none text-white shadow-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Notifications
              </h3>
              {unreadCount > 0 ? (
                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
                  {unreadCount} new
                </span>
              ) : null}
            </div>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={markingAll}
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 transition-colors hover:text-teal-800 disabled:opacity-50"
              >
                <CheckCheck className="size-3.5" />
                Mark all read
              </button>
            ) : null}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="space-y-3 p-4">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="size-8 shrink-0 animate-pulse rounded-lg bg-slate-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-32 animate-pulse rounded bg-slate-100" />
                      <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <span className="mx-auto mb-2.5 inline-flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <Bell className="size-5" />
                </span>
                <p className="text-sm font-medium text-slate-700">
                  No notifications yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Booking, payment, and verification updates will appear here.
                </p>
              </div>
            ) : (
              notifications.map((item) => {
                const config = TYPE_ICON_STYLE[item.type] ?? {
                  bg: "bg-slate-100 text-slate-600 border-slate-200",
                  icon: Bell,
                };
                const Icon = config.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => void handleItemClick(item)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                      item.isRead ? "opacity-80" : "bg-teal-50/40"
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border ${config.bg}`}
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {item.title}
                        </p>
                        <span className="shrink-0 text-[11px] text-slate-500">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {item.message}
                      </p>
                    </div>
                    {!item.isRead ? (
                      <span
                        aria-hidden="true"
                        className="mt-2 size-2 shrink-0 rounded-full bg-teal-600"
                      />
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
