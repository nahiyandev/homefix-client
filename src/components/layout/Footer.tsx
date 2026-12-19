import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-teal-600 text-white">
                <Image
                  src="/safecare-logo-white.png"
                  alt="SafeCare logo"
                  width={22}
                  height={22}
                  className="size-5.5 object-contain"
                />
              </span>
              <span className="text-lg font-bold tracking-tight text-white">
                Safe<span className="text-teal-400">Care</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              SafeCare connects patients with verified medical specialists
              across Bangladesh for reliable telehealth and in-clinic
              consultations.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="transition-colors hover:text-teal-400">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/doctors"
                  className="transition-colors hover:text-teal-400"
                >
                  Find Specialists
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-colors hover:text-teal-400"
                >
                  About SafeCare
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-teal-400"
                >
                  Contact Support
                </Link>
              </li>
              <li>
                <Link
                  href="/profile"
                  className="transition-colors hover:text-teal-400"
                >
                  My Profile
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/doctors"
                  className="transition-colors hover:text-teal-400"
                >
                  Verified Doctors Directory
                </Link>
              </li>
              <li>
                <Link
                  href="/ai-assistant"
                  className="transition-colors hover:text-teal-400"
                >
                  AI Health Assistant
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-teal-400"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition-colors hover:text-teal-400"
                >
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 space-y-3 border-t border-slate-800 pt-6 text-xs text-slate-400">
          <p className="rounded-lg border border-slate-800 bg-slate-900/70 px-4 py-3 text-slate-300">
            SafeCare helps you find and book specialists. It does not replace
            professional medical advice.
          </p>
          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <p>© {new Date().getFullYear()} SafeCare. All rights reserved.</p>
            <p>Telehealth &amp; Specialist Care Booking Platform</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
