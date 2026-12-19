"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sparkles,
  Sun,
  UserCircle,
  X,
} from "lucide-react";
import { LogoutConfirmDialog } from "@/components/layout/LogoutConfirmDialog";
import { NavbarTypewriterName } from "@/components/layout/NavbarTypewriterName";
import { NavbarUserAvatar } from "@/components/layout/NavbarUserAvatar";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import type { UserRole } from "@/types/auth";

const ROLE_LABELS: Record<UserRole, string> = {
  patient: "Patient",
  operator: "Doctor",
  admin: "Admin",
};

const ROLE_BADGE_CLASSES: Record<UserRole, string> = {
  patient: "bg-teal-50 text-teal-800 border-teal-200",
  operator: "bg-sky-50 text-sky-800 border-sky-200",
  admin: "bg-amber-50 text-amber-800 border-amber-200",
};

export function Navbar() {
  const pathname = usePathname();
  const { user, isLoading, logout } = useAuth();
  const { lang, t, toggleLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
    setDropdownOpen(false);
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinkClass = (href: string) => {
    const isActive =
      href === "/" ? pathname === "/" : pathname.startsWith(href);
    return `text-sm font-medium transition-colors ${
      isActive ? "text-teal-700" : "text-slate-600 hover:text-teal-700"
    }`;
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur supports-backdrop-filter:bg-white/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <Image
              src="/safecare-logo-white.png"
              alt="SafeCare logo"
              width={22}
              height={22}
              className="size-5.5 object-contain"
              priority
            />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Safe<span className="text-teal-600">Care</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          <Link href="/" className={navLinkClass("/")}>
            {t.nav.home}
          </Link>
          <Link href="/doctors" className={navLinkClass("/doctors")}>
            {t.nav.findSpecialists}
          </Link>
          <Link
            href="/#departments"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-teal-700"
          >
            {t.nav.clinicsDepartments}
          </Link>
          <Link
            href="/#how-it-works"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-teal-700"
          >
            {t.nav.howItWorks}
          </Link>
          <Link
            href="/ai-assistant"
            className={`inline-flex items-center gap-1.5 ${navLinkClass("/ai-assistant")}`}
          >
            <Sparkles className="size-3.5 text-teal-600" />
            {t.nav.aiAssistant}
          </Link>
        </nav>

        {/* Desktop auth area + language & theme toggle */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={toggleLang}
            aria-label={
              lang === "en" ? "Switch to Bangla" : "Switch to English"
            }
            title={lang === "en" ? "বাংলায় দেখুন" : "View in English"}
            className="inline-flex h-8 items-center rounded-full border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-teal-300 hover:text-teal-700"
          >
            {lang === "en" ? "বাংলা" : "EN"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="inline-flex size-9 items-center justify-center rounded-full bg-transparent text-slate-600 transition-colors hover:text-teal-600 dark:text-amber-400 dark:hover:text-amber-300"
          >
            {theme === "dark" ? (
              <Sun className="size-4.5" />
            ) : (
              <Moon className="size-4.5" />
            )}
          </button>

          {user ? <NotificationBell /> : null}

          {isLoading ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-slate-100" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((open) => !open)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                data-role={user.role}
                className="safecare-running-border relative inline-flex rounded-full text-left shadow-xs"
              >
                <span
                  data-role={user.role}
                  className="safecare-chip-surface flex items-center gap-2.5 rounded-full py-1 pl-1.5 pr-3"
                >
                  <NavbarUserAvatar
                    name={user.name}
                    src={user.profileImage}
                    role={user.role}
                  />
                  <span className="flex items-center gap-2">
                    <NavbarTypewriterName key={user.name} name={user.name} />
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${ROLE_BADGE_CLASSES[user.role]}`}
                    >
                      {ROLE_LABELS[user.role]}
                    </span>
                  </span>
                  <ChevronDown className="size-4 text-slate-500" />
                </span>
              </button>

              {dropdownOpen ? (
                <div
                  role="menu"
                  data-role={user.role}
                  className="safecare-running-border absolute right-0 mt-2 w-56 rounded-xl shadow-lg"
                >
                  <div className="relative z-10 rounded-lg bg-white p-1.5">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/dashboard"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-teal-50 hover:text-teal-800"
                      >
                        <LayoutDashboard className="size-4 text-teal-600" />
                        {t.nav.dashboard}
                      </Link>

                      <Link
                        href="/dashboard/appointments"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-teal-50 hover:text-teal-800"
                      >
                        <CalendarCheck className="size-4 text-teal-600" />
                        {user.role === "operator"
                          ? t.nav.scheduleQueue
                          : t.nav.myAppointments}
                      </Link>

                      <Link
                        href="/profile"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-teal-50 hover:text-teal-800"
                      >
                        <UserCircle className="size-4 text-teal-600" />
                        {t.nav.profileSettings}
                      </Link>
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setDropdownOpen(false);
                          setLogoutDialogOpen(true);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        <LogOut className="size-4" />
                        {t.nav.logout}
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <Link href="/login">
                <Button type="button" variant="ghost">
                  {t.nav.login}
                </Button>
              </Link>
              <Link href="/register">
                <Button type="button">{t.nav.register}</Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile notification bell + language + theme toggle + menu button */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <button
            type="button"
            onClick={toggleLang}
            aria-label={
              lang === "en" ? "Switch to Bangla" : "Switch to English"
            }
            className="inline-flex h-8 items-center rounded-full border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700"
          >
            {lang === "en" ? "বাংলা" : "EN"}
          </button>
          {user ? <NotificationBell /> : null}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="inline-flex size-9 items-center justify-center rounded-full bg-transparent text-slate-600 transition-colors hover:text-teal-600 dark:text-amber-400 dark:hover:text-amber-300"
          >
            {theme === "dark" ? (
              <Sun className="size-4.5" />
            ) : (
              <Moon className="size-4.5" />
            )}
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex size-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800"
            >
              {t.nav.home}
            </Link>
            <Link
              href="/doctors"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800"
            >
              {t.nav.findSpecialists}
            </Link>
            <Link
              href="/#departments"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800"
            >
              {t.nav.clinicsDepartments}
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800"
            >
              {t.nav.howItWorks}
            </Link>
            <Link
              href="/ai-assistant"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800"
            >
              <Sparkles className="size-4 text-teal-600" />
              {t.nav.aiAssistant}
            </Link>
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-2">
                  <NavbarUserAvatar
                    name={user.name}
                    src={user.profileImage}
                    role={user.role}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {ROLE_LABELS[user.role]}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/profile" onClick={() => setMobileOpen(false)}>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                    >
                      Profile Settings
                    </Button>
                  </Link>
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                    >
                      Dashboard
                    </Button>
                  </Link>
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  className="w-full"
                  onClick={() => {
                    setMobileOpen(false);
                    setLogoutDialogOpen(true);
                  }}
                >
                  <LogOut className="size-4" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button type="button" variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <Button type="button" className="w-full">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}

      <LogoutConfirmDialog
        open={logoutDialogOpen}
        onOpenChange={setLogoutDialogOpen}
        userName={user?.name}
        onConfirmLogout={logout}
      />
    </header>
  );
}
