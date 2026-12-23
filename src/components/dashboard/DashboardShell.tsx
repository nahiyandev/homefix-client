"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  BarChart3,
  Building2,
  CalendarCheck,
  CalendarClock,
  CreditCard,
  FileText,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquareQuote,
  Package,
  Receipt,
  Settings,
  Sparkles,
  UserCircle,
  Users,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { ProviderAvatar } from "@/components/Providers/ProviderAvatar";
import { LogoutConfirmDialog } from "@/components/layout/LogoutConfirmDialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationTree } from "@/i18n/dictionary";
import type { UserRole } from "@/types/auth";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const ROLE_LABELS: Record<UserRole, string> = {
  Customer: "Customer",
  operator: "Provider / Operator",
  admin: "Administrator",
};

const ROLE_SHELL_THEME: Record<
  UserRole,
  {
    brandBg: string;
    brandText: string;
    activeNav: string;
    activeIcon: string;
    mobileActiveNav: string;
    portalPill: string;
  }
> = {
  Customer: {
    brandBg: "bg-teal-600",
    brandText: "text-teal-600",
    activeNav: "bg-teal-50 text-teal-800",
    activeIcon: "text-teal-600",
    mobileActiveNav: "border-teal-200 bg-teal-50 text-teal-800",
    portalPill: "bg-teal-50 text-teal-700 border-teal-200",
  },
  operator: {
    brandBg: "bg-sky-600",
    brandText: "text-sky-600",
    activeNav: "bg-sky-50 text-sky-800",
    activeIcon: "text-sky-600",
    mobileActiveNav: "border-sky-200 bg-sky-50 text-sky-800",
    portalPill: "bg-sky-50 text-sky-700 border-sky-200",
  },
  admin: {
    brandBg: "bg-amber-600",
    brandText: "text-amber-600",
    activeNav: "bg-amber-50 text-amber-800",
    activeIcon: "text-amber-600",
    mobileActiveNav: "border-amber-200 bg-amber-50 text-amber-800",
    portalPill: "bg-amber-50 text-amber-700 border-amber-200",
  },
};

const getNavItemsForRole = (role: UserRole, t: TranslationTree): NavItem[] => {
  if (role === "Customer") {
    return [
      { label: t.dashboard.overview, href: "/dashboard/customer", icon: LayoutDashboard },
      {
        label: t.dashboard.myBookings,
        href: "/dashboard/customer/bookings",
        icon: CalendarCheck,
      },
      {
        label: t.dashboard.paymentHistory,
        href: "/dashboard/customer/payments",
        icon: CreditCard,
      },
      {
        label: t.dashboard.serviceDocuments,
        href: "/dashboard/customer/records",
        icon: FileText,
      },
      {
        label: t.dashboard.wishlist,
        href: "/dashboard/customer/wishlist",
        icon: Heart,
      },
      { label: t.dashboard.profile, href: "/profile", icon: UserCircle },
    ];
  }

  if (role === "operator") {
    return [
      { label: t.dashboard.overview, href: "/dashboard/operator", icon: LayoutDashboard },
      {
        label: t.dashboard.mySlots,
        href: "/dashboard/operator/slots",
        icon: CalendarClock,
      },
      {
        label: t.dashboard.servicePackages,
        href: "/dashboard/operator/packages",
        icon: Package,
      },
      {
        label: t.dashboard.myBookings,
        href: "/dashboard/operator/customers",
        icon: Users,
      },
      {
        label: t.dashboard.earnings,
        href: "/dashboard/operator/earnings",
        icon: Wallet,
      },
      { label: t.dashboard.profile, href: "/profile", icon: UserCircle },
    ];
  }

  return [
    { label: t.dashboard.overview, href: "/dashboard/admin", icon: LayoutDashboard },
    {
      label: t.dashboard.ProviderVerification,
      href: "/dashboard/admin/verification",
      icon: BadgeCheck,
    },
    {
      label: t.dashboard.performance,
      href: "/dashboard/admin/performance",
      icon: BarChart3,
    },
    {
      label: t.dashboard.reviewModeration,
      href: "/dashboard/admin/reviews",
      icon: MessageSquareQuote,
    },
    {
      label: t.dashboard.categories,
      href: "/dashboard/admin/categories",
      icon: Building2,
    },
    {
      label: t.dashboard.bookings,
      href: "/dashboard/admin/bookings",
      icon: CalendarCheck,
    },
    {
      label: t.dashboard.userManagement,
      href: "/dashboard/admin/users",
      icon: Users,
    },
    {
      label: t.dashboard.transactions,
      href: "/dashboard/admin/transactions",
      icon: Receipt,
    },
    {
      label: t.dashboard.contactMessages,
      href: "/dashboard/admin/contacts",
      icon: Mail,
    },
    {
      label: t.dashboard.siteSettings,
      href: "/dashboard/admin/settings",
      icon: Settings,
    },
    { label: t.dashboard.profile, href: "/profile", icon: UserCircle },
  ];
};

const QUICK_NAV_ITEMS: NavItem[] = [
  { label: "Back to Home", href: "/", icon: Home },
  { label: "Find Providers", href: "/providers", icon: Wrench },
  { label: "AI Service Assistant", href: "/ai-assistant", icon: Sparkles },
  { label: "Profile Settings", href: "/profile", icon: Settings },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  if (!user) {
    return null;
  }

  const navItems = getNavItemsForRole(user.role, t);
  const roleTheme = ROLE_SHELL_THEME[user.role];

  const isActive = (href: string) => {
    if (
      href === "/dashboard/customer" ||
      href === "/dashboard/operator" ||
      href === "/dashboard/admin"
    ) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex flex-1 flex-col bg-slate-50/70 lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="border-b border-slate-100 p-5">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span
              className={`inline-flex size-8 items-center justify-center rounded-lg text-white ${roleTheme.brandBg}`}
            >
              <Image
                src="/HomeFix-logo-white.png"
                alt="HomeFix logo"
                width={18}
                height={18}
                className="size-4.5 object-contain"
              />
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900">
                Home<span className={roleTheme.brandText}>Fix</span>
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                {ROLE_LABELS[user.role]} Portal
              </p>
            </div>
          </Link>
        </div>

        <nav
          aria-label="Dashboard navigation"
          className="flex-1 overflow-y-auto p-3"
        >
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? roleTheme.activeNav
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`size-4 ${
                      active ? roleTheme.activeIcon : "text-slate-400"
                    }`}
                  />
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Quick Navigation
            </p>
            <div className="space-y-1">
              {QUICK_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/" ? pathname === "/" : isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                      active
                        ? roleTheme.activeNav
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <Icon
                      className={`size-3.5 ${
                        active ? roleTheme.activeIcon : "text-slate-400"
                      }`}
                    />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 flex items-center gap-3">
            <ProviderAvatar
              name={user.name}
              src={user.profileImage}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user.name}
              </p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setLogoutDialogOpen(true)}
            className="w-full justify-center gap-2 text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="size-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Mobile dashboard top nav */}
      <div className="border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex size-7 items-center justify-center rounded-lg text-white ${roleTheme.brandBg}`}
            >
              <Image
                src="/HomeFix-logo-white.png"
                alt="HomeFix logo"
                width={16}
                height={16}
                className="size-4 object-contain"
              />
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleTheme.portalPill}`}
            >
              {ROLE_LABELS[user.role]} Portal
            </span>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setLogoutDialogOpen(true)}
            className="gap-1.5 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="size-3.5" />
            Logout
          </Button>
        </div>

        <nav
          aria-label="Mobile dashboard navigation"
          className="mt-3 flex gap-1.5 overflow-x-auto pb-1"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? roleTheme.mobileActiveNav
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon className="size-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main dashboard content */}
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>

      <LogoutConfirmDialog
        open={logoutDialogOpen}
        onOpenChange={setLogoutDialogOpen}
        userName={user.name}
        onConfirmLogout={logout}
      />
    </div>
  );
}
