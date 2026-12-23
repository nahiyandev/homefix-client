"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { settingsApi } from "@/lib/api";
import type { PublicSiteSettings } from "@/types/auth";

export function Footer() {
  const [settings, setSettings] = useState<PublicSiteSettings>({});

  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      try {
        const res = await settingsApi.public();
        if (active && res.settings) {
          setSettings(res.settings);
        }
      } catch {
        // Optional footer social links
      }
    };
    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const socialLinks = [
    settings.xUrl
      ? {
          label: "Follow HomeFix on X",
          href: settings.xUrl,
          icon: (
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4 fill-current"
            >
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          ),
        }
      : null,
    settings.facebookUrl
      ? {
          label: "Follow HomeFix on Facebook",
          href: settings.facebookUrl,
          icon: (
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4 fill-current"
            >
              <path d="M13.5 21v-8.2h2.75l.41-3.2H13.5V7.55c0-.93.26-1.56 1.59-1.56h1.7V3.13c-.29-.04-1.3-.13-2.48-.13-2.45 0-4.13 1.5-4.13 4.24V9.6H7.4v3.2h2.78V21h3.32z" />
            </svg>
          ),
        }
      : null,
    settings.linkedinUrl
      ? {
          label: "Follow HomeFix on LinkedIn",
          href: settings.linkedinUrl,
          icon: (
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4 fill-current"
            >
              <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A1.96 1.96 0 1 0 5.29 7.42 1.96 1.96 0 0 0 5.25 3.5ZM20.44 13.02C20.44 9.75 18.7 8.23 16.37 8.23C14.49 8.23 13.65 9.26 13.18 9.99V8.5H9.8C9.84 9.48 9.8 19.5 9.8 19.5H13.18V13.36C13.18 13.03 13.21 12.7 13.3 12.46C13.57 11.8 14.18 11.12 15.2 11.12C16.53 11.12 17.06 12.14 17.06 13.63V19.5H20.44V13.02Z" />
            </svg>
          ),
        }
      : null,
    settings.youtubeUrl
      ? {
          label: "Watch HomeFix on YouTube",
          href: settings.youtubeUrl,
          icon: (
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4 fill-current"
            >
              <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.9 12l-6.3 3.6Z" />
            </svg>
          ),
        }
      : null,
  ].filter(Boolean) as Array<{
    label: string;
    href: string;
    icon: React.ReactNode;
  }>;

  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-teal-600 text-white">
                <Image
                  src="/HomeFix-logo-white.png"
                  alt="HomeFix logo"
                  width={22}
                  height={22}
                  className="size-5.5 object-contain"
                />
              </span>
              <span className="text-lg font-bold tracking-tight text-white">
                Home<span className="text-teal-400">Fix</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              HomeFix connects homeowners with verified service providers across
              Bangladesh for reliable Cleaning, Electrical, Plumbing, AC Repair,
              and Painting services.
            </p>

            {socialLinks.length > 0 ? (
              <div className="flex items-center gap-2.5 pt-1">
                {socialLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:border-teal-500/60 hover:text-teal-400"
                  >
                    {item.icon}
                  </a>
                ))}
              </div>
            ) : null}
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
                  href="/providers"
                  className="transition-colors hover:text-teal-400"
                >
                  Find Providers
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-colors hover:text-teal-400"
                >
                  About HomeFix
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
                  Profile Settings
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
                  href="/providers"
                  className="transition-colors hover:text-teal-400"
                >
                  Verified Providers Directory
                </Link>
              </li>
              <li>
                <Link
                  href="/ai-assistant"
                  className="transition-colors hover:text-teal-400"
                >
                  AI Service Assistant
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
            HomeFix helps you discover and book verified home service providers
            with upfront pricing and transparent reviews.
          </p>
          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <p>© {new Date().getFullYear()} HomeFix. All rights reserved.</p>
            <p>Home Service Booking Platform</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
